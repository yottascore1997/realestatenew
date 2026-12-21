"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Video,
  Sparkles,
  Send,
  CalendarClock,
  Trash2,
  CheckCircle2,
  Loader2,
  Film,
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

interface SocialPost {
  id: string;
  title: string;
  platform: string;
  hook: string | null;
  script: string;
  caption: string | null;
  hashtags: string | null;
  mediaUrl: string | null;
  status: string;
  publishedAt: string | null;
  createdAt: string;
}

interface ProjectOption {
  id: string;
  name: string;
  city: string;
}

export function SocialAgentTab() {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [hasIg, setHasIg] = useState(false);

  const [platform, setPlatform] = useState<
    "INSTAGRAM_REEL" | "YOUTUBE_SHORTS" | "FACEBOOK" | "LINKEDIN"
  >("INSTAGRAM_REEL");
  const [projectId, setProjectId] = useState("");
  const [topic, setTopic] = useState("");
  const [ctaKeyword, setCtaKeyword] = useState("LEADS");
  const [generating, setGenerating] = useState(false);
  const [activePost, setActivePost] = useState<SocialPost | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(() => {
    Promise.all([
      fetch("/api/ai/social").then((r) => r.json()),
      fetch("/api/projects").then((r) => r.json()),
    ])
      .then(([s, p]) => {
        if (!s.error) {
          const list = s.posts ?? [];
          setPosts(list);
          setHasIg(Boolean(s.hasInstagramConnected));
          if (!activePost && list.length > 0) setActivePost(list[0]);
        }
        if (Array.isArray(p)) setProjects(p);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (generating) return;
    setGenerating(true);
    setToast(null);
    try {
      const res = await fetch("/api/ai/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform,
          projectId: projectId || undefined,
          topic: topic.trim() || undefined,
          ctaKeyword: ctaKeyword.trim() || "LEADS",
        }),
      });
      if (res.ok) {
        const created = (await res.json()) as SocialPost;
        setActivePost(created);
        setTopic("");
        setToast("Reel Script, Hook, Caption & Visual Storyboard generated!");
        load();
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleAction = async (
    id: string,
    action: "PUBLISH" | "SCHEDULE" | "DELETE"
  ) => {
    setToast(null);
    const res = await fetch("/api/ai/social", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        action,
        scheduledFor:
          action === "SCHEDULE"
            ? new Date(Date.now() + 86400000).toISOString()
            : undefined,
      }),
    });
    const data = await res.json();
    if (action === "DELETE") {
      if (activePost?.id === id) setActivePost(null);
      setToast("Draft deleted.");
    } else if (action === "PUBLISH") {
      setToast(
        data.livePublished
          ? "Published directly to Instagram via Graph API!"
          : "Marked Published in CRM Queue (connect Instagram ID in Settings for direct auto-post)."
      );
      setActivePost(data);
    } else {
      setToast("Scheduled for tomorrow 10:00 AM.");
      setActivePost(data);
    }
    load();
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Reel Script & Post Generator */}
        <Card className="crm-card border-[#e3deff] bg-white lg:col-span-5">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
                <Video className="h-4 w-4 text-[#5b45ff]" />
                AI Social &amp; Reel Director
              </CardTitle>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                Pick a CRM project &amp; generate viral reel script + storyboard + captions
              </p>
            </div>
            <span className="rounded-full bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-bold text-[#4338ca]">
              {hasIg ? "IG Connected" : "Studio Mode"}
            </span>
          </CardHeader>

          <form onSubmit={handleGenerate} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#151236]">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as typeof platform)}
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
              >
                <option value="INSTAGRAM_REEL">Instagram Reel (9:16)</option>
                <option value="YOUTUBE_SHORTS">YouTube Shorts</option>
                <option value="FACEBOOK">Facebook Reels</option>
                <option value="LINKEDIN">LinkedIn Showcase</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#151236]">
                Select CRM Project (Optional)
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
              >
                <option value="">-- Any / Custom Topic --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#151236]">
                Custom Angle / Offer
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Zero Stamp Duty 3BHK Penthouse Tour"
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#151236]">
                DM Trigger Keyword
              </label>
              <input
                type="text"
                value={ctaKeyword}
                onChange={(e) => setCtaKeyword(e.target.value)}
                placeholder="LEADS or BROCHURE"
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
              />
            </div>

            <button
              type="submit"
              disabled={generating}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] py-2.5 text-sm font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110 disabled:opacity-60"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Generate Script, Caption &amp; Reel Preview
            </button>
          </form>

          {/* Saved Queue List */}
          <div className="mt-5 border-t border-[#ece9fc] pt-4">
            <p className="mb-2 text-xs font-extrabold text-[#151236]">
              Generated Queue ({posts.length})
            </p>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {posts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setActivePost(p)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 transition ${
                    activePost?.id === p.id
                      ? "border-[#5b45ff] bg-[#f3f1ff]"
                      : "border-[#e3deff] bg-[#f8f7ff] hover:border-[#c7beff]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#151236]">{p.title}</p>
                    <p className="text-[10px] font-semibold text-[#5f5d7a]">
                      {p.platform.replace(/_/g, " ")}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      p.status === "PUBLISHED"
                        ? "bg-emerald-100 text-emerald-700"
                        : p.status === "SCHEDULED"
                          ? "bg-sky-100 text-sky-700"
                          : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Live 9:16 Reel Preview & Script Studio */}
        <Card className="crm-card border-[#e3deff] bg-white lg:col-span-7">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
                <Film className="h-4 w-4 text-[#5b45ff]" />
                9:16 Reel Storyboard &amp; Auto-Publisher
              </CardTitle>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                Preview hook overlay, full scene-by-scene Hinglish script &amp; publish
              </p>
            </div>
          </CardHeader>

          {!activePost ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
              Generate your first AI Reel script on the left to preview &amp; publish
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* 9:16 Reel Visual Mockup */}
              <div className="md:col-span-5">
                <div className="relative mx-auto aspect-[9/16] max-w-[230px] overflow-hidden rounded-2xl border-4 border-[#151236] bg-[#151236] shadow-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      activePost.mediaUrl ||
                      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={activePost.title}
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#151236] via-transparent to-[#151236]/55" />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-[#5b45ff] px-2 py-0.5 text-[9px] font-extrabold uppercase text-white">
                    {activePost.platform.replace(/_/g, " ")}
                  </span>
                  <div className="absolute inset-x-3 bottom-3 space-y-1.5 text-white">
                    <p className="rounded-lg bg-amber-400 px-2 py-1 text-[10px] font-extrabold leading-tight text-[#151236]">
                      {activePost.hook}
                    </p>
                    <p className="text-[11px] font-extrabold">{activePost.title}</p>
                    <p className="text-[9px] font-semibold text-indigo-200">
                      Comment &quot;{ctaKeyword}&quot; for Floor Plan
                    </p>
                  </div>
                </div>
              </div>

              {/* Script + Caption + Publish Actions */}
              <div className="space-y-3 md:col-span-7">
                <div>
                  <p className="text-xs font-extrabold text-[#151236]">Scene-by-Scene Script</p>
                  <pre className="mt-1 max-h-44 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3 font-sans text-xs leading-relaxed text-[#151236]">
                    {activePost.script}
                  </pre>
                </div>

                <div>
                  <p className="text-xs font-extrabold text-[#151236]">Caption &amp; Hashtags</p>
                  <div className="mt-1 rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3 text-xs text-[#151236]">
                    <p className="whitespace-pre-line font-medium">{activePost.caption}</p>
                    <p className="mt-2 font-bold text-[#5b45ff]">{activePost.hashtags}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAction(activePost.id, "PUBLISH")}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-3 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-110"
                  >
                    <Send className="h-3.5 w-3.5" /> Publish Now
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(activePost.id, "SCHEDULE")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] px-3 py-2.5 text-xs font-bold text-[#4338ca] hover:bg-[#e7e2ff]"
                  >
                    <CalendarClock className="h-3.5 w-3.5" /> Schedule
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(activePost.id, "DELETE")}
                    className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-rose-600 hover:bg-rose-100"
                    title="Delete Draft"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
