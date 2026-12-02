// In-browser breed prediction with TensorFlow.js (model is served from /model on GitHub Pages).
import type { GraphModel } from "@tensorflow/tfjs";

export interface BreedPrediction {
  breed: string;
  confidence: number; // 0–1
  rank: number;
}

const IMG_SIZE = 224;
const TOP_K = 5;

type Loaded = {
  tf: typeof import("@tensorflow/tfjs");
  model: GraphModel;
  labels: string[];
};

let loading: Promise<Loaded> | null = null;

function loadModel(): Promise<Loaded> {
  if (!loading) {
    loading = (async () => {
      const base = import.meta.env.BASE_URL;
      const tf = await import("@tensorflow/tfjs");
      const [model, labelsRes] = await Promise.all([
        tf.loadGraphModel(`${base}model/model.json`),
        fetch(`${base}model/labels.json`),
      ]);
      if (!labelsRes.ok) throw new Error("labels.json not found");
      const labels = (await labelsRes.json()) as string[];
      return { tf, model, labels };
    })().catch((err) => {
      loading = null; // allow retry
      throw new Error(
        "Could not load the AI model. Run the “Train model” GitHub workflow first. (" +
          (err instanceof Error ? err.message : String(err)) + ")",
      );
    });
  }
  return loading;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read the image"));
    img.src = src;
  });
}

export async function predictBreed(dataUrl: string): Promise<BreedPrediction[]> {
  const [{ tf, model, labels }, img] = await Promise.all([loadModel(), loadImage(dataUrl)]);

  // The model embeds EfficientNet preprocessing, so it expects raw 0–255 pixels.
  const probs = tf.tidy(() => {
    const px = tf.browser.fromPixels(img).toFloat();
    const resized = tf.image.resizeBilinear(px, [IMG_SIZE, IMG_SIZE]).expandDims(0);
    const out = model.predict(resized) as import("@tensorflow/tfjs").Tensor;
    return out.squeeze();
  });
  const values = Array.from(await probs.data());
  probs.dispose();

  return values
    .map((confidence, i) => ({ breed: labels[i] ?? `class-${i}`, confidence }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, TOP_K)
    .map((p, i) => ({ ...p, rank: i + 1 }));
}
