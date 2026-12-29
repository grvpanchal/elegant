/**
 * One multiple-choice question. Submitting marks the choice, shows the right one
 * and the explanation, and locks the answer until "Try again", or the marks would
 * no longer match the choice.
 */
import { AppElement } from "elegant/utils/element.js";

export default class Quiz extends AppElement {
  static props = { correct: "string" }; // the letter of the right option

  setup() {
    this.form = this.$("form");
    this.result = this.$(".quiz-mcq__result");
    this.verdict = this.$(".quiz-mcq__verdict");
    this.answer = this.$$(".quiz-mcq__correct-line, .quiz-mcq__explanation");
    this.again = this.$("[type=reset]");
    this.radios = this.$$("[type=radio]");

    this.listen(this.form, "submit", (event) => {
      event.preventDefault();
      this.check(this.radios.find((radio) => radio.checked));
    });
    // Choosing an option is what the reminder asked for, so it goes away.
    this.listen(this.form, "change", () => {
      if (!this.dataset.answered) this.result.hidden = true;
    });
    // The browser clears the choice after this event, so the marks go after that.
    this.listen(this.form, "reset", () => setTimeout(() => this.clear()));
  }

  check(chosen) {
    // The reminder uses the same box, so the answer in it waits for a choice.
    this.answer.forEach((part) => {
      part.hidden = !chosen;
    });
    this.result.hidden = false;
    if (!chosen) {
      this.verdict.textContent = "Please select an answer first.";
      return;
    }
    const isRight = chosen.value === this.correct;
    this.verdict.textContent = isRight ? "Correct!" : "Not quite.";
    this.dataset.answered = "true";
    this.classList.add(isRight ? "quiz-mcq--correct" : "quiz-mcq--incorrect");
    this.again.hidden = false;
    this.radios.forEach((radio) => {
      radio.disabled = radio !== chosen;
      const option = radio.closest("label");
      if (radio === chosen) option.dataset.state = "selected";
      else if (radio.value === this.correct) option.dataset.state = "answer";
    });
    this.emit("answered", { correct: isRight });
  }

  clear() {
    delete this.dataset.answered;
    this.classList.remove("quiz-mcq--correct", "quiz-mcq--incorrect");
    this.result.hidden = true;
    this.again.hidden = true;
    this.radios.forEach((radio) => {
      radio.disabled = false;
      delete radio.closest("label").dataset.state;
    });
  }
}
