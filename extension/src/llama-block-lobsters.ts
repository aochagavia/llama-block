import {getSavedMode, Mode} from "./dal";
import {applyLlamaBlockingWithMode, SiteConfig} from "./shared";

function getElementsToMark(submission: Element): Element[] {
    return Array.of(submission)
}

let lobstersSiteConfig: SiteConfig = {
    name: "lobsters",
    getTopLevelElement: (): Element|null => {
        return document.querySelector("body");
    },
    isPageIndividualSubmission: (): boolean => {
        return window.location.pathname.match("/s/[a-z]+") != null;
    },
    getIndividualPageSubmissionUrl: (): string|null => {
        return document.querySelector("main#inside a.u-url")?.getAttribute("href") ?? null
    },
    getIndividualPageContentToMark: (): Element|null => {
        return document.querySelector("main#inside")
    },
    getSubmissions: (): Element[] => {
        return Array.from(document.querySelectorAll("main#inside li.story"))
    },
    getSubmissionUrl: (submission: Element): string|null => {
        return submission.querySelector("a.u-url")?.getAttribute("href") ?? null
    },
    getElementsToMark: (submission: Element):Element[] => {
        return Array.of(submission)
    }

}


async function applyLlamaBlocking() {
    const stored_mode = await getSavedMode();
    return applyLlamaBlockingWithMode(stored_mode, lobstersSiteConfig);
}

browser.storage.onChanged.addListener(
    (changes, _) => {
        if (Object.hasOwn(changes, "mode")) {
            void applyLlamaBlocking();
        }
    });

void applyLlamaBlocking();
