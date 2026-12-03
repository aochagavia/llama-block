import {Mode} from "./dal";
import {isLlamaBlocked} from "./engine";


let BLOCK_MODE_CLASS = "llama-block-block";
let FLAG_MODE_CLASS = "llama-block-flag";
let MATCH_CLASS = "llama-block-match";
let MESSAGE_ID = "llama-block-message";

export function blockedMessageExists(): boolean {
    let messageElement = document.getElementById(MESSAGE_ID)
    return messageElement != null;

}

export function makeBlockMessageElement(): Element {
    let blockedMessage = document.createElement("h2");
    blockedMessage.id = MESSAGE_ID;
    blockedMessage.innerText = "LLama Block blocked this discussion";
    return blockedMessage
}



export function addModeClass(element: Element, mode: Mode) {
    switch (mode) {
        case Mode.Flag:
            element.classList.remove(BLOCK_MODE_CLASS);
            element.classList.add(FLAG_MODE_CLASS);
            break;
        case Mode.Block:
            element.classList.remove(FLAG_MODE_CLASS);
            element.classList.add(BLOCK_MODE_CLASS);
            break;
    }
}

export async function markIndividualSubmissionView(
    isIndividualSubmission: () => boolean,
    getIndividualPageSubmissionUrl: () => string | null,
    getContainerToBlock: () => Element | null,
) {
    if (isIndividualSubmission()) {
        let submissionUrl = getIndividualPageSubmissionUrl()
        if (submissionUrl != null) {
            let submissionUrlIsLLamaBlocked = await isLlamaBlocked(submissionUrl)
            if (submissionUrlIsLLamaBlocked) {
                let containerToBlock = getContainerToBlock()
                if (containerToBlock == null) {
                    return;
                }
                containerToBlock.classList.add(MATCH_CLASS);
                if (!blockedMessageExists()) {
                    let blockMessageElement = makeBlockMessageElement();
                    containerToBlock.after(blockMessageElement);
                }
            }
        }
    }

}

export async function markSubmissions(
    getSubmissions: () => Element[],
    getSubmissionUrl: (submission: Element) => string | null,
    getElementsToMark: (submission: Element) => Element[]
) {
    let submissions = getSubmissions();
    for (const submission of submissions) {
        let url = getSubmissionUrl(submission);

        if (url != null) {
            let urlIsLlamaBlocked = await isLlamaBlocked(url);
            if (urlIsLlamaBlocked) {
                console.log("BLOCKED");
                // Apply a class to all relevant rows.
                let rowsToMark = getElementsToMark(submission);
                for (const rowToMark of rowsToMark) {
                    rowToMark.classList.add(MATCH_CLASS);
                }
            }
        }
    }
}

/**
 * An abstraction for running the blocking logic on both HackerNews and Lobste.rs
 */
export interface SiteConfig {
    /** The name of the site or config, for debugging */
    name: string;
    /**
     * Returns an element at the top level of the page,
     *
     * We will attach a class to this element depending on the mode of the extension.
     * This allows us to write CSS rules which check for the existence of the mode class.
     * */
    getTopLevelElement: () => Element | null
    /** Whether we are looking at an individual submission (comments page)*/
    isPageIndividualSubmission: () => boolean,
    /** Get the submission URL (for when we are viewing comments) */
    getIndividualPageSubmissionUrl: () => string | null,
    /** Get the title & comments to hide */
    getIndividualPageContentToMark: () => Element | null,
    /** Get all submissions on the page (home page) */
    getSubmissions: () => Element[],
    /** For each submission, extract the url */
    getSubmissionUrl: (submission: Element) => string | null,
    /**
     * Get page elements associated with a submission (depends on site structure)
     *
     * HackerNews will return several rows in a table.
     * */
    getElementsToMark: (submission: Element) => Element[]
}

export async function applyLlamaBlockingWithMode(stored_mode: Mode, config: SiteConfig) {
    console.log("applyLlamaBlocking");
    // Find the top-level container and add a class to it which we will use to toggle the mode.
    let topLevelElement = config.getTopLevelElement();
    if (topLevelElement == null) {
        console.log("Top level element not found");
        return;
    }
    addModeClass(topLevelElement, stored_mode);
    // Check to see if this page is an individual submission (comments page),
    // If it is, check to see if the submission is blocked, mark the title and comments accordingly.
    // A marked element has the class "llama-block-match", which is used to block or strike-through content.
    await markIndividualSubmissionView(
        config.isPageIndividualSubmission,
        config.getIndividualPageSubmissionUrl,
        config.getIndividualPageContentToMark,
    )

    // Iterate over all submission (as if on the home page). Extract each submission's URL and see if it is blocked,
    // If the URL is blocked then apply the "llama-block-match" class so that the extension's CSS is applied.
    await markSubmissions(
        config.getSubmissions,
        config.getSubmissionUrl,
        config.getElementsToMark
    )
}