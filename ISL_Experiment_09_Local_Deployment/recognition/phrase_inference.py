"""Deployment inference for Experiment 09. Input: RAW (T,228) landmarks, not normalized."""
from pathlib import Path
import numpy as np
import torch
from torch import nn
from torch.nn.utils.rnn import pack_padded_sequence, pad_packed_sequence
KEYS=('left_hand','right_hand','pose','left_presence','right_presence','pose_presence')
def raw_sequence(filepath):
    with np.load(filepath, allow_pickle=False) as d:
        assert set(KEYS).issubset(d.files), (filepath,d.files)
        T=len(d['left_hand']); assert T>0
        for k,dim in [('left_hand',63),('right_hand',63),('pose',99)]:
            assert d[k].shape==(T,dim), (filepath,k,d[k].shape)
        for k in KEYS[3:]:
            assert d[k].shape==(T,) and np.isin(d[k],[0,1]).all(), (filepath,k)
        x=np.concatenate([d[k] for k in KEYS[:3]]+[d[k][:,None] for k in KEYS[3:]],axis=1).astype(np.float32)
        assert x.shape==(T,228) and np.isfinite(x).all(), filepath
        if 'frame_count' in d.files: assert int(d['frame_count'])==T, filepath
    return x

MAX_FRAMES=256
EPS=1e-3
FEATURE_SCHEMA_VERSION='isl_csltr_228_shoulder_v1'

def preprocess_sequence(x,max_frames=MAX_FRAMES):
    x=np.asarray(x,dtype=np.float32)
    assert x.ndim==2 and x.shape[1]==228
    x=x.copy()
    # Presence mask columns 225, 226, 227.
    h1=x[:,:63].reshape(-1,21,3); h2=x[:,63:126].reshape(-1,21,3)
    pose=x[:,126:225].reshape(-1,33,3)
    p=(x[:,227]>0.5)
    shoulder_mid=(pose[:,11,:]+pose[:,12,:])/2.0
    shoulder_scale=np.linalg.norm(pose[:,11,:2]-pose[:,12,:2],axis=1)
    valid=p & (shoulder_scale>0.05)
    if np.any(valid):
        mid=shoulder_mid[valid,None,:]
        scale=np.maximum(shoulder_scale[valid,None,None],0.05)
        for a,pres in ((h1,x[:,225]),(h2,x[:,226]),(pose,x[:,227])):
            z=a[valid].copy()
            # Avoid centring missing sets of landmarks.
            z=(z-mid)/scale
            z=np.clip(z,-10,10)
            z[pres[valid]<0.5]=0
            a[valid]=z
    x=np.concatenate([h1.reshape(-1,63),h2.reshape(-1,63),pose.reshape(-1,99),x[:,225:228]],axis=1).astype('float32')
    if len(x)>max_frames:
        sel=np.linspace(0,len(x)-1,max_frames).round().astype(int)
        x=x[sel]
    assert np.isfinite(x).all()
    return x


class PhraseBiGRU(nn.Module):
    def __init__(self,n_classes,hidden=96,dropout=0.30):
        super().__init__()
        self.input=nn.Sequential(nn.LayerNorm(228),nn.Linear(228,128),nn.ReLU(),nn.Dropout(dropout))
        self.rnn=nn.GRU(128,hidden,num_layers=2,batch_first=True,bidirectional=True,dropout=dropout)
        self.head=nn.Sequential(nn.LayerNorm(4*hidden),nn.Dropout(dropout),nn.Linear(4*hidden,n_classes))
    def forward(self,x,lengths):
        h=self.input(x)
        packed=pack_padded_sequence(h,lengths.cpu(),batch_first=True,enforce_sorted=False)
        h,_=self.rnn(packed)
        h,_=pad_packed_sequence(h,batch_first=True)
        mask=torch.arange(h.size(1),device=h.device)[None,:]<lengths.to(h.device)[:,None]
        avg=(h*mask.unsqueeze(-1)).sum(1)/lengths.to(h.device)[:,None]
        mx=h.masked_fill(~mask.unsqueeze(-1),float('-inf')).amax(1)
        return self.head(torch.cat([avg,mx],dim=1))


class PhraseRecognizer:
    def __init__(self, checkpoint, device='cpu'):
        self.device=torch.device(device)
        ck=torch.load(checkpoint,map_location='cpu',weights_only=True)
        if ck['feature_schema']!=FEATURE_SCHEMA_VERSION or ck['architecture']!='PhraseBiGRU_mean_max_v1' or ck['input_dim']!=228 or ck['max_frames']!=MAX_FRAMES:
            raise ValueError('Incompatible model schema')
        self.classes=ck['classes']
        self.model=PhraseBiGRU(len(self.classes),ck['hidden'],ck['dropout']).to(self.device)
        self.model.load_state_dict(ck['model_state'],strict=True)
        self.model.eval()
    @torch.inference_mode()
    def predict_raw(self, raw):
        raw=np.asarray(raw,dtype=np.float32)
        if raw.ndim!=2 or raw.shape[1]!=228 or not len(raw) or not np.isfinite(raw).all():
            raise ValueError('Expected finite nonempty raw (T,228) landmarks')
        if not np.isin(raw[:,225:228],[0,1]).all():
            raise ValueError('Presence flags must be 0 or 1')
        if not np.any((raw[:,225]>0.5)|(raw[:,226]>0.5)):
            return {'status':'rejected','text':None,'reason':'no_hand_landmarks','confidence':None}
        seq=preprocess_sequence(raw)
        p=self.model(torch.from_numpy(seq)[None].to(self.device),torch.tensor([len(seq)])).softmax(-1)[0].cpu().numpy()
        idx=int(p.argmax())
        return {'status':'predicted','text':self.classes[idx],'class_id':idx,'confidence':float(p[idx]),'confidence_calibrated':False,'frames':len(raw)}
    def predict_npz(self,path):
        return self.predict_raw(raw_sequence(path))

if __name__=='__main__':
    import argparse,json
    p=argparse.ArgumentParser(); p.add_argument('checkpoint'); p.add_argument('npz'); a=p.parse_args()
    print(json.dumps(PhraseRecognizer(a.checkpoint).predict_npz(a.npz),indent=2))
