import { React, ReactDOM, BrowserRouter, Link, NavLink, Routes, Route, useLocation, useNavigate } from "./vendor-ebd6c98f80.js";
import { content, english } from "./content-311a710e2e.js";

const h = React.createElement;
const LanguageContext = React.createContext(null);
const storageKey = "jhmin-language";
const supported = value => value === "ko" || value === "en";

function readPreference() {
  const query = new URLSearchParams(location.search).get("lang");
  if (supported(query)) return query;
  try {
    const saved = localStorage.getItem(storageKey);
    if (supported(saved)) return saved;
  } catch {}
  return "ko";
}

function englishPeriod(value) {
  if (!/^\d{4}(?:\.\d{2})?(?:\s*~\s*(?:\d{4}(?:\.\d{2})?)?)?$/.test(value)) return value;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const date = part => {
    if (!part) return "present";
    const [year, month] = part.split(".");
    return month ? months[Number(month) - 1] + " " + year : year;
  };
  return value.split("~").map(part => date(part.trim())).join("–");
}

function translateData(value, lang, field) {
  if (typeof value === "string") return lang === "en" ? english[value] ?? (field === "period" ? englishPeriod(value) : value) : value;
  if (Array.isArray(value)) return value.map(item => translateData(item, lang));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translateData(item, lang, key)]));
  }
  return value;
}

function LanguageProvider({ children }) {
  const current = useLocation();
  const navigate = useNavigate();
  const [preferred, setPreferred] = React.useState(readPreference);
  const requested = new URLSearchParams(current.search).get("lang");
  const lang = supported(requested) ? requested : preferred;
  const t = React.useCallback(value => lang === "en" ? english[value] ?? value : value, [lang]);
  const data = React.useMemo(() => translateData(content, lang), [lang]);

  const languageUrl = React.useCallback((next, path = current.pathname, search = current.search, hash = current.hash) => {
    const params = new URLSearchParams(search);
    params.set("lang", next);
    return path + "?" + params.toString() + hash;
  }, [current.pathname, current.search, current.hash]);

  const localLink = React.useCallback(to => {
    const hashAt = to.indexOf("#");
    const pathAndSearch = hashAt < 0 ? to : to.slice(0, hashAt);
    const hash = hashAt < 0 ? "" : to.slice(hashAt);
    const queryAt = pathAndSearch.indexOf("?");
    const path = queryAt < 0 ? pathAndSearch : pathAndSearch.slice(0, queryAt);
    const search = queryAt < 0 ? "" : pathAndSearch.slice(queryAt);
    return languageUrl(lang, path, search, hash);
  }, [lang, languageUrl]);

  React.useEffect(() => {
    setPreferred(lang);
    try { localStorage.setItem(storageKey, lang); } catch {}
    document.documentElement.lang = lang;
    document.title = lang === "en"
      ? "Jihyun Min (민지현) | AI & Mathematics Education Portfolio"
      : "민지현 | 수학교육·AI교육·에듀테크 포트폴리오";
    const description = lang === "en"
      ? "Learning content and EdTech projects by Jihyun Min, spanning mathematics textbooks, coding curricula and AI learning tools."
      : "민지현의 수학교육·컴퓨터교육·AI교육 포트폴리오. 초중등 교육 콘텐츠 개발, Python·AI 강의, RAG 학습 챗봇과 정부과제 경험을 소개합니다.";
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      document.querySelector(selector)?.setAttribute("content", description);
    }
    document.querySelector('meta[property="og:site_name"]')?.setAttribute("content", lang === "en" ? "Jihyun Min Portfolio" : "Jihyun Min 포트폴리오");
    document.querySelector('meta[property="og:locale"]')?.setAttribute("content", lang === "en" ? "en_US" : "ko_KR");
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", "https://blairmj.github.io/jhmin/" + (lang === "en" ? "?lang=en" : ""));
  }, [lang]);

  function selectLanguage(event, next) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setPreferred(next);
    navigate(languageUrl(next), { replace: true, preventScrollReset: true });
  }

  return h(LanguageContext.Provider, { value: { lang, t, data, localLink, languageUrl, selectLanguage } }, children);
}

const useLanguage = () => React.useContext(LanguageContext);
const sentenceLines = value => value.replace(/([가-힣)])\.[ \t]+(?=\S)/g, "$1.\n");

function LocalLink({ to, children, ...props }) {
  const { localLink } = useLanguage();
  return h(Link, { ...props, to: localLink(to) }, children);
}

function PageHead({ eyebrow, title, lead }) {
  return h("section", { className: "page-head" },
    h("div", { className: "inner" },
      h("p", { className: "eyebrow" }, eyebrow),
      h("h1", null, title),
      lead && h("p", { className: "lead sent" }, sentenceLines(lead))
    )
  );
}

function Home() {
  const { t, data } = useLanguage();
  const { profile, careers, projects, careerSummaries } = data;
  return h(React.Fragment, null,
    h("section", { className: "hero" },
      h("div", { className: "inner hero-grid" },
        h("div", null,
          h("p", { className: "eyebrow" }, profile.areas),
          h("h1", { className: "hero-name" }, profile.name),
          h("p", { className: "hero-summary sent" }, sentenceLines(profile.summary))
        )
      )
    ),
    h("section", { className: "section" },
      h("div", { className: "inner" },
        h("div", { className: "section-row" },
          h("h2", { className: "section-title" }, t("대표 경력")),
          h(LocalLink, { to: "/career", className: "more" }, t("경력 상세보기"))
        ),
        h("ul", { className: "timeline-mini" }, careers.map(job =>
          h("li", { key: job.id },
            h("span", { className: "period" }, job.period),
            h("span", { className: "org" }, job.org),
            h("span", { className: "role" }, careerSummaries[job.id])
          )
        ))
      )
    ),
    h("section", { className: "section alt" },
      h("div", { className: "inner" },
        h("div", { className: "section-row" },
          h("h2", { className: "section-title" }, t("대표 프로젝트")),
          h(LocalLink, { to: "/projects", className: "more" }, t("프로젝트 상세보기"))
        ),
        h("ul", { className: "card-grid" }, projects.map(project =>
          h("li", { key: project.id },
            h(LocalLink, { to: "/projects#" + project.id, className: "card" },
              h("span", { className: "card-meta" }, project.category, " · ", project.period),
              h("span", { className: "card-title" }, project.title),
              h("span", { className: "card-body" }, project.summary)
            )
          )
        ))
      )
    )
  );
}

function ResumeEntries({ title, items }) {
  const { t } = useLanguage();
  return h(React.Fragment, null,
    h("h2", { className: "section-title gap" }, t(title)),
    h("ul", { className: "train-list" }, items.map((item, index) =>
      h("li", { key: index },
        h("span", { className: "period" }, item.period),
        h("div", null,
          h("h3", null, item.title),
          item.org && h("p", { className: "train-org" }, item.org),
          item.note && h("p", { className: "train-org" }, item.note)
        )
      )
    ))
  );
}

function Career() {
  const { lang, t, data } = useLanguage();
  const timeline = jobs => h("ol", { className: "timeline" }, jobs.map(job =>
          h("li", { key: job.id, id: job.id, className: "job" },
            h("div", { className: "job-side" }, h("p", { className: "period" }, job.period)),
            h("div", { className: "job-main" },
              h("h3", null, job.org),
              [job.team, job.role].filter(Boolean).length > 0 &&
                h("p", { className: "job-role" }, [job.team, job.role].filter(Boolean).join(" · ")),
              job.summary && h("p", { className: "sent" }, sentenceLines(job.summary)),
              h("ul", { className: "duty-list" }, job.duties.map((duty, index) =>
                h("li", { key: index },
                  duty.title && h("b", null, duty.title, " — "),
                  duty.body
                )
              ))
            )
          )
        ));
  return h(React.Fragment, null,
    h(PageHead, {
      eyebrow: "Experience",
      title: t("경력"),
      lead: lang === "en"
        ? "Over 18 years creating learning materials and digital products, from online question banks and textbooks to AI tutoring tools."
        : data.profile.career + " — 온라인 문제은행에서 수학 · 코딩 교재, AI 교육서비스까지"
    }),
    h("section", { className: "section" },
      h("div", { className: "inner read" },
        [
          ["work", "실무 경력"],
          ["teaching", "교육 경력"]
        ].map(([kind, title]) =>
          h("section", { key: kind, id: kind + "-experience", className: "career-group", "aria-label": t(title) },
            h("h2", { className: "section-title" }, t(title)),
            timeline(data.careers.filter(job => job.kind === kind))
          )
        ),
        h(ResumeEntries, { title: "정부과제 및 산학협력", items: data.collaborations })
      )
    )
  );
}

function Projects() {
  const { t, data } = useLanguage();
  return h(React.Fragment, null,
    h(PageHead, { eyebrow: "Portfolio", title: t("프로젝트") }),
    h("section", { className: "section" },
      h("div", { className: "inner read" },
        h("nav", { className: "toc", "aria-label": t("프로젝트 목차") },
          data.projects.map(project =>
            h("a", { key: project.id, href: "#" + project.id },
              h("span", { className: "num" }, project.no), project.title
            )
          )
        ),
        data.projects.map(project =>
          h("article", { key: project.id, id: project.id, className: "project" },
            h("p", { className: "card-meta" }, t("프로젝트 "), project.no, " · ", project.category),
            h("h2", null, project.title),
            h("p", { className: "program sent" }, sentenceLines(project.summary)),
            h("dl", { className: "proj-overview" },
              [
                ["기간 및 소속", project.period + " / " + project.org],
                ["담당 역할", project.role],
                ["수행 범위", project.scope],
                ["주요 결과", project.result]
              ].map(([label, value]) =>
                h("div", { key: label }, h("dt", null, t(label)), h("dd", null, value))
              )
            ),
            h("ul", { className: "proj-stats" }, project.stats.map((stat, index) =>
              h("li", { key: index }, h("strong", null, stat.value), h("span", null, stat.label))
            )),
            project.sections.map((section, index) =>
              h("div", { key: index, className: "proj-sec" },
                section.title && h("h3", null, section.title),
                h("ul", { className: "duty-list" }, section.items.map((item, itemIndex) =>
                  h("li", { key: itemIndex }, item)
                ))
              )
            ),
            h("div", { className: "proj-foot" },
              h("span", null, t("기술 · 도구")),
              h("ul", { className: "chip-list" }, project.stack.map(tool => h("li", { key: tool }, tool)))
            )
          )
        )
      )
    )
  );
}

function Writing() {
  const { lang, t, data } = useLanguage();
  const textbookList = (label, items) => h("ul", { className: "dots textbook-list", "aria-label": t(label) },
    items.map(title => h("li", { key: title }, t(title)))
  );
  return h(React.Fragment, null,
    h(PageHead, { eyebrow: "Writing · Teaching", title: t("저술 및 강의") }),
    h("section", { className: "section" },
      h("div", { className: "inner read" },
        h("h2", { className: "section-title" }, t("저술 및 강의")),
        h("ul", { className: "train-list" },
          h("li", null,
            h("span", { className: "period" }, t("2026.11.30 ~ 2027.02.05 (진행 중)")),
            h("div", null,
              h("h3", null, t("서울대학교 언어교육원"), " / ", t("IT 강사")),
              h("p", { className: "train-org" }, t("한국어교육센터")),
              h("p", { className: "train-org" }, t("말레이시아 정부 초청 장학생 대상 Python 및 AI 강의")),
              h("p", { className: "train-org" }, t("인터랙티브 이북을 활용해 개념 이해와 실습 완성도를 높입니다."))
            )
          ),
          h("li", null,
            h("span", { className: "period" }, t("코딩교육")),
            h("div", null,
              h("h3", null, t("코딩 교재 기획·집필 및 강의")),
              textbookList("코딩 교재 목록", ["초등용 스크래치 코딩", "중등용 파이썬 기초", "유아용 언플러그드 로봇 코딩"]),
              h("p", { className: "train-org" }, t("교재 기획·집필 및 강의. 독자·중고등학생 대상 파이썬 강의."))
            )
          ),
          h("li", null,
            h("span", { className: "period" }, t("수학교육")),
            h("div", null,
              h("h3", null, t("수학 교재 기획·개발·집필·검수")),
              textbookList("수학 교재 목록", [
                "창의사고력 수학 팩토(FACTO) 개정판 — 집필·검수", "한방에 꽂히는 수학", "따라쓰는 서술형 수학",
                "쉽게 푸는 중학 수학", "꼭 알아야 하는 중학 수학", "우리들의 수학(고등)"
              ])
            )
          ),
          h("li", null,
            h("span", { className: "period" }, lang === "en" ? "2026–present" : "2026 ~"),
            h("div", null,
              h("h3", null, t("인공지능 원리 및 활용 교재")),
              h("p", { className: "train-org" }, t("경인교육대학교 · 교재 집필 참여 중"))
            )
          ),
          h("li", null,
            h("span", { className: "period" }, "2018"),
            h("div", null,
              h("h3", null, t("번역서 『파이썬으로 시작하는 코딩』")),
              h("p", { className: "train-org" }, t("브라이언 칼링·말리 아데어 지음 · 민지현 옮김 · 코딩타임")),
              h("a", { className: "book-link", href: "https://www.yes24.com/product/goods/64468687", target: "_blank", rel: "noopener noreferrer" },
                t("YES24 도서 정보 (새 창)"))
            )
          )
        ),
        h("h2", { className: "section-title gap" }, t("학술활동")),
        h("ul", { className: "train-list" }, data.academic.map((item, index) =>
          h("li", { key: index },
            h("span", { className: "period" }, item.period),
            h("div", null, h("h3", null, item.title), item.note && h("p", { className: "train-org" }, item.note))
          )
        )),
        h("h2", { className: "section-title gap" }, t("학력")),
        h("ul", { className: "edu-list" }, data.education.map((item, index) =>
          h("li", { key: index },
            h("span", { className: "period" }, item.period),
            h("div", null,
              h("h3", null, item.school),
              h("p", null, item.major),
              item.note && h("p", { className: "edu-note" }, item.note)
            ),
            h("span", null)
          )
        )),
        h(ResumeEntries, { title: "자격증", items: data.certifications }),
        h(ResumeEntries, { title: "어학", items: data.languages }),
        h(ResumeEntries, { title: "교육 이수", items: data.training })
      )
    )
  );
}

function Layout() {
  const { pathname, hash } = useLocation();
  const { lang, t, data, localLink, languageUrl, selectLanguage } = useLanguage();
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => { setMenuOpen(false); }, [pathname, hash, lang]);
  React.useEffect(() => {
    if (hash) {
      let id;
      try { id = decodeURIComponent(hash.slice(1)); } catch { id = hash.slice(1); }
      const target = document.getElementById(id);
      if (target) { target.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  const navItems = [{ to: "/", label: "홈", end: true }, { to: "/career", label: "경력" },
    { to: "/projects", label: "프로젝트" }, { to: "/education", label: "저술 및 강의" }];

  return h("div", { className: "app" },
    h("a", { className: "skip-link", href: "#main-content" }, lang === "en" ? "Skip to content" : "본문으로 바로가기"),
    h("header", { className: "nav" },
      h("div", { className: "inner nav-inner" },
        h(NavLink, { to: localLink("/"), className: "brand" },
          h("span", { className: "brand-name" }, data.profile.englishName)),
        h("nav", { id: "nav-menu", className: menuOpen ? "nav-menu open" : "nav-menu", "aria-label": t("주 메뉴") },
          navItems.map(item => h(NavLink, { key: item.to, to: localLink(item.to), end: item.end }, t(item.label)))),
        h("nav", { className: "language-switch", "aria-label": lang === "en" ? "Language selection" : "언어 선택" },
          [{ code: "ko", label: "한국어", title: "한국어로 보기" }, { code: "en", label: "EN", title: "View in English" }].map(item =>
            h(Link, {
              key: item.code, to: languageUrl(item.code), lang: item.code, hrefLang: item.code,
              "aria-current": lang === item.code ? "page" : undefined,
              "aria-label": item.title, title: item.title,
              onClick: event => selectLanguage(event, item.code)
            }, item.label)
          )
        ),
        h("button", { type: "button", className: "nav-toggle", "aria-expanded": menuOpen, "aria-controls": "nav-menu",
          onClick: () => setMenuOpen(!menuOpen) }, t(menuOpen ? "닫기" : "메뉴"))
      )
    ),
    h("main", { className: "main", id: "main-content" },
      h(Routes, null,
        h(Route, { path: "/", element: h(Home) }),
        h(Route, { path: "/career", element: h(Career) }),
        h(Route, { path: "/projects", element: h(Projects) }),
        h(Route, { path: "/education", element: h(Writing) }),
        h(Route, { path: "*", element: h(Home) })
      )
    ),
    h("footer", { className: "footer" },
      h("div", { className: "inner footer-inner" },
        h("div", null,
          h("p", { className: "footer-name" }, data.profile.name),
          h("p", { className: "footer-contact" }, h("a", { href: "mailto:" + data.profile.email }, data.profile.email))
        ),
        h("p", { className: "footer-bottom" },
          h("span", null, "© ", new Date().getFullYear(), " ", data.profile.name, ". All rights reserved."),
          h("span", { className: "nowrap" }, h("span", { className: "sep" }, "|"), "Designed & Developed by Aebon, Ph.D")
        )
      )
    )
  );
}

const base = /\.github\.io$/.test(location.hostname) && location.pathname.split("/")[1]
  ? "/" + location.pathname.split("/")[1] : "/";

ReactDOM.createRoot(document.getElementById("root")).render(
  h(React.StrictMode, null,
    h(BrowserRouter, { basename: base },
      h(LanguageProvider, null, h(Layout))
    )
  )
);

