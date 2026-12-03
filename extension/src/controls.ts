import {getSavedMode, Mode, setSavedMode} from "./dal";

// Load the current value into the extension
function setSavedValueInHtml(mode: string): void {
  console.log("Setting mode");
  console.log(mode);
  if (mode == undefined) {
    mode = "flag";
  }
  let radioButton = document.querySelector(`input[name="mode"][value="${mode}"]`);
  if (radioButton) {
    (<HTMLInputElement>radioButton).checked = true;
  } else {
    console.log("No radio button found");
  }
}

getSavedMode().then(setSavedValueInHtml);

document.addEventListener("click", (event) => {
  if (event.target == null) {
    return;
  }
  let targetElement = <Element>event.target;
  if (!targetElement.classList.contains("mode-choice")) {
    return;
  }

  let choice = (<HTMLInputElement>event.target).value as Mode;
  setSavedMode(choice);
});
