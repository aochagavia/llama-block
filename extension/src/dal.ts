
export enum Mode {
  Flag="flag",
  Block="block",
}

enum StorageKey {
  Mode = "mode"
}

function extractMode(res: any) {
  let modeValue = res.mode;
  if (modeValue == undefined) {
    return Mode.Flag;
  }
  if (!Object.values(Mode).includes(modeValue as Mode)) {
    return Mode.Flag;
  }
  return modeValue as Mode;
}

export async function getSavedMode(): Promise<Mode> {
  const stored = await browser.storage.sync.get(StorageKey.Mode);
  return extractMode(stored);
}

export function setSavedMode(value: Mode) {
  browser.storage.sync.set({[StorageKey.Mode]: value});
}

