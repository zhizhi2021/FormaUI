import { useEffect, useState } from "react";
import {
  FlatCard,
  FlatInput,
  PillButton,
  SculptedEmptyState,
  SegmentedControl,
  StatusBadge,
} from "../../components/forma";
import { xboardApi } from "../api";
import { KnowledgeCategoryGlyph } from "../components/PageVisuals";
import { formatDateTime } from "../format";
import { useI18n } from "../i18n";
import { renderRichContent } from "../markdown";
import type { KnowledgeArticle, KnowledgeGrouped } from "../types";

export function KnowledgePage() {
  const { locale, t } = useI18n();
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [grouped, setGrouped] = useState<KnowledgeGrouped>({});
  const [loading, setLoading] = useState(true);
  const [activeArticle, setActiveArticle] = useState<KnowledgeArticle | null>(null);
  const [returningToList, setReturningToList] = useState(false);
  const [loadingArticle, setLoadingArticle] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = window.setTimeout(() => {
      xboardApi
        .getKnowledgeList(locale, keyword.trim() || undefined)
        .then((res) => {
          if (active) setGrouped(res && typeof res === "object" ? res : {});
        })
        .catch(() => {
          if (active) setGrouped({});
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [keyword, locale]);

  const openArticle = async (article: KnowledgeArticle) => {
    setActiveArticle(article);
    window.scrollTo({ top: 0, behavior: "auto" });
    if (!article.body) {
      setLoadingArticle(true);
      try {
        const detail = await xboardApi.getKnowledgeDetail(article.id);
        setActiveArticle(detail);
      } finally {
        setLoadingArticle(false);
      }
    }
  };

  if (activeArticle) {
    return (
      <div key={`article-${activeArticle.id}`} className="forma-view-forward grid min-w-0 gap-4">
        <div>
          <PillButton
            variant="secondary"
            size="sm"
            onClick={() => {
              setReturningToList(true);
              setActiveArticle(null);
            }}
          >
            {t("know.backToList")}
          </PillButton>
        </div>

        <FlatCard variant="surface" radius="xl" padding="lg">
          <div className="space-y-5">
            <div className="space-y-2 border-b border-surface-2 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="accent" size="sm">
                  {activeArticle.category}
                </StatusBadge>
                <span className="font-mono text-xs text-ink-3">
                  {t("know.updatedAt", { time: formatDateTime(activeArticle.updated_at) })}
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-ink">
                {activeArticle.title}
              </h2>
            </div>

            {loadingArticle ? (
              <div className="py-12 text-center text-sm text-ink-3">
                {t("know.loadingBody")}
              </div>
            ) : activeArticle.body ? (
              <article
                className="max-w-3xl space-y-3.5 text-sm leading-relaxed text-ink-2 [&_a]:text-accent [&_a]:underline [&_blockquote]:rounded-[14px] [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:bg-bg [&_blockquote]:px-3.5 [&_blockquote]:py-2 [&_code]:rounded [&_code]:bg-bg [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h1]:text-lg [&_h1]:font-bold [&_h1]:text-ink [&_h2]:pt-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-ink [&_h3]:pt-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-ink [&_hr]:border-surface-2 [&_img]:max-w-full [&_img]:rounded-[16px] [&_li]:ml-4 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_pre]:overflow-x-auto [&_pre]:rounded-[16px] [&_pre]:bg-bg [&_pre]:p-3.5 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_.v2board-no-access]:rounded-[16px] [&_.v2board-no-access]:bg-warn-soft [&_.v2board-no-access]:px-4 [&_.v2board-no-access]:py-3 [&_.v2board-no-access]:text-xs [&_.v2board-no-access]:font-medium [&_.v2board-no-access]:text-warn"
                dangerouslySetInnerHTML={{ __html: renderRichContent(activeArticle.body) }}
              />
            ) : (
              <SculptedEmptyState compact title={t("know.noBody")} />
            )}
          </div>
        </FlatCard>
      </div>
    );
  }

  const categories = Object.entries(grouped);
  const activeCat =
    selectedCategory === "all" || grouped[selectedCategory]
      ? selectedCategory
      : "all";
  const visibleCategories =
    activeCat === "all"
      ? categories
      : categories.filter(([cat]) => cat === activeCat);

  return (
    <div
      key="knowledge-list"
      className={`${returningToList ? "forma-view-back" : "forma-panel-in"} grid min-w-0 gap-4`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <search className="w-full sm:max-w-xs">
          <FlatInput
            aria-label={t("know.searchPlaceholder")}
            placeholder={t("know.searchPlaceholder")}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            clearable
            onClear={() => setKeyword("")}
            shape="pill"
            surface="surface"
          />
        </search>

        {categories.length > 1 && (
          <div className="max-w-full overflow-x-auto pb-0.5">
            <SegmentedControl
              ariaLabel={t("nav.knowledge")}
              value={activeCat}
              onChange={setSelectedCategory}
              options={[
                { value: "all", label: t("common.all") },
                ...categories.map(([cat]) => ({ value: cat, label: cat })),
              ]}
            />
          </div>
        )}
      </div>

      {!loading && visibleCategories.length === 0 ? (
        <FlatCard variant="surface" radius="xl" padding="lg">
          <SculptedEmptyState
            title={t("know.emptyTitle")}
            description={t("know.emptyDesc")}
          />
        </FlatCard>
      ) : (
        <div className="grid gap-4">
          {visibleCategories.map(([category, articles], catIdx) => (
            <FlatCard
              key={category}
              variant="surface"
              radius="xl"
              padding="md"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <KnowledgeCategoryGlyph index={catIdx} />
                  <h2 className="truncate text-base font-semibold tracking-tight text-ink">
                    {category}
                  </h2>
                </div>
                <StatusBadge tone="neutral" dot={false}>
                  {t("common.articlesCount", { count: articles.length })}
                </StatusBadge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {articles.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => openArticle(article)}
                    className="group flex cursor-pointer flex-col justify-between gap-3 rounded-[20px] bg-bg p-4 text-left transition-[background-color,transform] duration-200 ease-atelier hover:-translate-y-0.5 hover:bg-surface-2 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <div className="text-sm font-semibold text-ink">
                      {article.title}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-ink-3">
                      <span>{t("know.updatedAt", { time: formatDateTime(article.updated_at) })}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink transition-colors duration-200 group-hover:bg-accent group-hover:text-accent-fg">
                        <span>{t("know.readMore")}</span>
                        <span className="inline-block transition-transform duration-200 ease-atelier group-hover:translate-x-0.5">
                          →
                        </span>
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </FlatCard>
          ))}
        </div>
      )}
    </div>
  );
}
