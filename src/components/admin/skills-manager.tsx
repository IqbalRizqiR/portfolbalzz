"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import type { SkillCategoryDTO } from "@/lib/default-data";
import type { Tone } from "@/components/ui/accent-pill";
import { TONE_STYLES } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import {
  deleteSkillAction,
  deleteSkillCategoryAction,
  saveSkillAction,
  saveSkillCategoryAction,
} from "@/actions/portfolio";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/components/ui/cn";

export function SkillsManager({
  initialCategories,
}: {
  initialCategories: SkillCategoryDTO[];
}) {
  const router = useRouter();
  const toast = useToast();

  const [catName, setCatName] = React.useState("");
  const [catSlug, setCatSlug] = React.useState("");
  const [skillName, setSkillName] = React.useState("");
  const [skillCategoryId, setSkillCategoryId] = React.useState(
    initialCategories[0]?.id ?? ""
  );
  const [skillTone, setSkillTone] = React.useState<Tone>("SKY");

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    try {
      await saveSkillCategoryAction({
        name: catName,
        slug:
          catSlug ||
          catName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
        sortOrder: initialCategories.length + 1,
      });
      setCatName("");
      setCatSlug("");
      toast.push("success", "Skill category added.");
      router.refresh();
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "Failed.");
    }
  }

  async function addSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!skillCategoryId) return;
    try {
      await saveSkillAction({
        categoryId: skillCategoryId,
        name: skillName,
        accentTone: skillTone,
        sortOrder: 10,
        isVisible: true,
      });
      setSkillName("");
      toast.push("success", "Skill chip added & synced.");
      router.refresh();
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "Failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#F8FAFC]">Skills &amp; Stack</h1>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Manage filter tabs and color-coded tech stack chips on your portfolio.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <form
          onSubmit={addCategory}
          className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5 space-y-3"
        >
          <h2 className="text-sm font-bold text-[#F8FAFC]">
            Add Skill Category Tab
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Cloud & DevOps"
              className="flex-1 rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
            />
            <Button type="submit" variant="glass" size="sm">
              <Plus className="h-3.5 w-3.5" /> Add Tab
            </Button>
          </div>
        </form>

        <form
          onSubmit={addSkill}
          className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5 space-y-3"
        >
          <h2 className="text-sm font-bold text-[#F8FAFC]">Add Skill Chip</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <input
              required
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="e.g. Kubernetes"
              className="sm:col-span-5 rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
            />
            <select
              value={skillCategoryId}
              onChange={(e) => setSkillCategoryId(e.target.value)}
              className="sm:col-span-4 rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-2.5 py-2 text-xs text-[#F8FAFC]"
            >
              {initialCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={skillTone}
              onChange={(e) => setSkillTone(e.target.value as Tone)}
              className="sm:col-span-3 rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-2.5 py-2 text-xs text-[#F8FAFC]"
            >
              <option value="SKY">Sky</option>
              <option value="MINT">Mint</option>
              <option value="CORAL">Coral</option>
            </select>
          </div>
          <Button type="submit" variant="primary" size="sm">
            <Plus className="h-3.5 w-3.5" /> Add Skill
          </Button>
        </form>
      </div>

      <div className="space-y-4">
        {initialCategories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#F8FAFC]">{cat.name}</h3>
                <span className="font-mono text-[10px] text-[#64748B]">
                  slug: {cat.slug} · {cat.skills.length} items
                </span>
              </div>
              {!cat.id.startsWith("cat-") && (
                <button
                  type="button"
                  onClick={async () => {
                    await deleteSkillCategoryAction(cat.id);
                    toast.push("success", "Category removed.");
                    router.refresh();
                  }}
                  className="text-xs text-[#64748B] hover:text-[#FB7185] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {cat.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="inline-flex items-center gap-2 rounded-[10px] border border-white/[0.08] bg-[#1B2130] px-3 py-1.5 text-xs text-[#F8FAFC]"
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      TONE_STYLES[skill.accentTone]?.dot ?? "bg-[#38BDF8]"
                    )}
                  />
                  <span>{skill.name}</span>
                  {!skill.id.startsWith("sk-") && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteSkillAction(skill.id);
                        toast.push("success", "Skill removed.");
                        router.refresh();
                      }}
                      className="ml-1 text-[#64748B] hover:text-[#FB7185] cursor-pointer"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
