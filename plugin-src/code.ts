import { scaleAndPositionNode, phaseEmoji } from "./helpers";

figma.showUI(__html__, { themeColors: true, width: 510 + 213, height: 510 + 80 });

const saveToStorage = async (key: string, value: any) => {
  await figma.clientStorage.setAsync(key, value);
};

const loadFromStorage = async (key: string) => {
  const value = await figma.clientStorage.getAsync(key);
  figma.ui.postMessage({ type: "storage-loaded", key, value });
};

const addImage = async (img: string, phase: string, disclaimer = false) => {
  // Fallback to image
  const base64 = img.split(",")[1];
  const data = figma.base64Decode(base64);
  const image = figma.createImage(data);
  const emoji = phaseEmoji(phase);

  const node = figma.createRectangle();
  node.fills = [{ type: "IMAGE", scaleMode: "FILL", imageHash: image.hash }];
  node.name = phase;
  scaleAndPositionNode(node, 1, 1200);
  figma.currentPage.selection = [node];
  if (disclaimer) {
    figma.notify(`${emoji} Image added (a Figma pro plan is required for video 😢)`);
  } else {
    figma.notify(`${emoji} Image added`);
  }
};

const addVideoOrImage = async (msg: { video: string; image: string, phase: string }) => {
  try {
    // Try video first
    const base64 = msg.video.split(",")[1];
    const data = figma.base64Decode(base64);
    const video = await figma.createVideoAsync(data);
    const emoji = phaseEmoji(msg.phase);

    const node = figma.createRectangle();
    node.fills = [{ type: "VIDEO", scaleMode: "FILL", videoHash: video.hash }];
    node.name = msg.phase;
    scaleAndPositionNode(node, 1, 1200);
    figma.currentPage.selection = [node];
    figma.notify(`${emoji} Video added`);
  } catch {
    // Fallback to image
    addImage(msg.image, msg.phase, true);
  }
};

const handlers: Record<string, (msg: any) => void | Promise<void>> = {
  "save-storage": (msg) => saveToStorage(msg.key, msg.value),
  "load-storage": (msg) => loadFromStorage(msg.key),
  "add-moon-phase-video": (msg) => addVideoOrImage(msg),
  "add-moon-phase-image": (msg) => addImage(msg.image, msg.phase)
};

figma.ui.onmessage = async (msg) => {
  const handler = handlers[msg.type];
  if (handler) {
    await handler(msg);
  }
};