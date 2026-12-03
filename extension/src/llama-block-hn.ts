import {getSavedMode} from "./dal";
import {
    applyLlamaBlockingWithMode,
    SiteConfig
} from "./shared";

function getSubmissions() {
    return Array.from(document.querySelectorAll("#hnmain tr.submission"))
}

function getSubmissionUrl(submission: Element): string|null {
    return submission.querySelector("td span.titleline a")?.getAttribute("href") ?? null;
}

function getElementsToMark(submission: Element): Element[] {
    let subline = <Element>submission.nextSibling;
    let divider = <Element>subline.nextSibling;
    return [
        submission,
        subline,
        divider
    ]
}

function isIndividualSubmission() {
    /*
    We can tell a top-level HN submission by looking for "submission" class
    in the top section. But this is less direct when looking at a nested comemnt.

    For now, we will only support blocking article comment pages.
     */
    let submission = document.querySelector("#hnmain .submission")
    return window.location.pathname == "/item" && submission != null;
}

function getIndividualPageSubmissionUrl() {
    return document.querySelector("#hnmain .submission .titleline a")?.getAttribute("href") ?? null
}

function getIndividualPageContainerToBlock() {
    return document.querySelector("#bigbox")
}

let hnSiteConfig: SiteConfig = {
    name: "hackernews",
    getTopLevelElement: (): Element | null => {
        return document.querySelector("#hnmain");
    },
    isPageIndividualSubmission: isIndividualSubmission,
    getIndividualPageSubmissionUrl: getIndividualPageSubmissionUrl,
    getIndividualPageContentToMark: getIndividualPageContainerToBlock,
    getSubmissions: getSubmissions,
    getSubmissionUrl: getSubmissionUrl,
    getElementsToMark: getElementsToMark
}


async function applyLlamaBlocking() {
    const stored_mode = await getSavedMode();
    return applyLlamaBlockingWithMode(stored_mode, hnSiteConfig);
}

browser.storage.onChanged.addListener(
    (changes, _) => {
        if (Object.hasOwn(changes, "mode")) {
            void applyLlamaBlocking();
        }
    });

void applyLlamaBlocking();
