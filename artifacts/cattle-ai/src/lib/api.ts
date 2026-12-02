// Supabase-backed replacement for the generated `@workspace/api-client-react` hooks.
import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "./supabase";
import { predictBreed, type BreedPrediction } from "./predict";

export type { BreedPrediction };

export interface Analysis {
  id: number;
  userId: string;
  imageData?: string | null;
  imageName?: string | null;
  topBreed: string;
  topConfidence: number;
  predictions: BreedPrediction[];
  notes?: string | null;
  createdAt: string;
}

type Row = {
  id: number;
  user_id: string;
  image_data: string | null;
  image_name: string | null;
  top_breed: string;
  top_confidence: number;
  predictions: BreedPrediction[];
  notes: string | null;
  created_at: string;
};

const toAnalysis = (r: Row): Analysis => ({
  id: r.id,
  userId: r.user_id,
  imageData: r.image_data,
  imageName: r.image_name,
  topBreed: r.top_breed,
  topConfidence: r.top_confidence,
  predictions: r.predictions,
  notes: r.notes,
  createdAt: r.created_at,
});

export const getListAnalysesQueryKey = () => ["analyses"] as const;

export function useListAnalyses(_params?: unknown, _options?: unknown) {
  return useQuery({
    queryKey: getListAnalysesQueryKey(),
    queryFn: async (): Promise<Analysis[]> => {
      const { data, error } = await supabase
        .from("analyses")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw new Error(error.message);
      return (data as Row[]).map(toAnalysis);
    },
  });
}

/** Small JPEG thumbnail so rows stay light (the full photo never leaves the browser). */
async function makeThumbnail(dataUrl: string, max = 480): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("Could not read the image"));
    i.src = dataUrl;
  });
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.75);
}

export function useCreateAnalysis() {
  return useMutation({
    mutationFn: async ({ data }: { data: { imageData: string; imageName?: string } }): Promise<Analysis> => {
      const predictions = await predictBreed(data.imageData);
      const top = predictions[0];
      const thumb = await makeThumbnail(data.imageData);

      const { data: row, error } = await supabase
        .from("analyses")
        .insert({
          image_data: thumb,
          image_name: data.imageName ?? null,
          top_breed: top.breed,
          top_confidence: top.confidence,
          predictions,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return toAnalysis(row as Row);
    },
  });
}

export function useDeleteAnalysis() {
  return useMutation({
    mutationFn: async ({ id }: { id: number }) => {
      const { error } = await supabase.from("analyses").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
  });
}
