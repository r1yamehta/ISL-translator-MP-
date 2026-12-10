
import string


class FingerspellingSession:

    def __init__(self):
        self.letters = []

    def add_letter(self, letter):

        letter = letter.strip().upper()

        if len(letter) != 1 or letter not in string.ascii_uppercase:
            raise ValueError("Invalid alphabet")

        self.letters.append(letter)

        return self.get_word()

    def backspace(self):

        if self.letters:
            self.letters.pop()

        return self.get_word()

    def get_word(self):
        return "".join(self.letters)

    def reset(self):
        self.letters.clear()

    def finalize(self):

        return {
            "source": "fingerspelling",
            "text": self.get_word(),
            "status": (
                "confirmed" if self.letters else "empty"
            )
        }
        
