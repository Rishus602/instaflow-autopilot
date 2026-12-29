import type {
  AutopilotConfig,
  OptimizationInsight,
  ScheduledPost,
} from "./types";

interface ThemeBlueprint {
  name: string;
  videoQuery: string;
  stories: Array<{
    hook: string;
    script: string;
    captionBody: string;
    question: string;
  }>;
  hashtags: string[];
}

/**
 * 3 AM FILES — High-Retention Blue-Ocean Storytelling Themes
 * (Dark Unsolved Mysteries, Eerie Psychology, World Enigmas, & Dark Humor Twists)
 */
export const TRENDING_THEMES: ThemeBlueprint[] = [
  {
    name: "Indian Unsolved Mysteries",
    videoQuery: "dark abandoned fort fog night vertical",
    stories: [
      {
        hook: "1,500 LOG. EK RAAT. GAYAB.",
        script:
          "0-3s [SLAM YELLOW]: '1,500 LOG. EK RAAT. GAYAB.'\nVO: '1825 ki ek raat... Rajasthan ke ek poore gaon ke 1,500 log achanak gayab ho gaye.'\n3-10s [CUT]: 'NO BODIES. NO FOOTPRINTS. KHANA CHULHE PAR.'\nVO: 'Na koi laash mili, na ladai ka nishaan. Khana chulhe par garam chhod kar sab chale gaye.'\n10-18s [HEARTBEAT RISE]: '200 SAAL BAAD BHI SHRAAP?'\nVO: 'Aaj 200 saal baad bhi koi wahan raat nahi ruk sakta.'\n18-24s [TENSION]: 'SURYAAST KE BAAD DARWAZE BAND.'\nVO: 'Archaeological Survey aaj bhi sunset ke baad gates band kar deta hai.'\n24-28s [CTA]: 'SACCHAI YA SHRAAP? COMMENT BELOW'",
        captionBody:
          "1825 me Rajasthan ke Kuldhara gaon ke 1,500 log ek hi raat me kahan gaye? Aaj 200 saal baad bhi suryaast ke baad wahan rukna allowed nahi hai.",
        question: "Tumhari theory kya hai — Shraap ya koi chhupa hua raaz?",
      },
      {
        hook: "YE JHEEL HAAR SAAL HADDIIYAN UGATI HAI.",
        script:
          "0-3s [SLAM YELLOW]: '500 KANKAAL. 16,500 FEET PAR.'\nVO: 'Uttarakhand ki Roopkund Lake me jab barf pighalti hai, toh saikdon insaani kankaal dikhte hain.'\n3-12s [CUT]: 'DNA TEST NE HILA DIYA.'\nVO: 'Scientists ne DNA test kiya toh pata chala ye log alag-alag deshon aur sadiyon ke the!'\n12-22s [TWIST]: 'KISNE MARA INHE?'\nVO: 'Koi ladai nahi — sab ke sir par golf-ball jaise gol chot ke nishaan the.'\n22-28s [CTA]: 'AAPKA GUESS KYA HAI? COMMENT'",
        captionBody:
          "Roopkund (Skeleton Lake) ka rahasya scientists ko aaj bhi confuse karta hai. 16,500 feet ki unchai par 500+ log kaise mare?",
        question: "Oole (hailstorm) ya kuch aur ajeeb? Comment me batao!",
      },
      {
        hook: "EK AISA GAON JAHAN PARINDE KHUD GIRTE HAIN.",
        script:
          "0-3s [SLAM YELLOW]: 'ASSAM KA MYSTERIOUS GAON.'\nVO: 'Har saal September-November me, Assam ke Jatinga me ek ajeeb cheez hoti hai.'\n3-12s [CUT]: 'SIIRF RAAT 7 SE 10 BAJE.'\nVO: 'Shaam 7 se 10 baje ke beech hazaron parinde zameen par seedha gir jaate hain.'\n12-22s [TWIST]: 'SIIRF EK CHHOTI SI PATTI PAR.'\nVO: 'Aur sabse darawni baat — ye sirf 1.5 km ke ek hi area me hota hai.'\n22-28s [CTA]: 'NATURE YA MYSTERY? COMMENT'",
        captionBody:
          "Assam ka Jatinga gaon — jahan parinde har saal ek hi waqt aur ek hi 1.5 km area me achanak gir jaate hain.",
        question: "Magnetic field ya koi unsolved mystery? Batao!",
      },
    ],
    hashtags: [
      "#darkmystery",
      "#indianmysteries",
      "#unsolvedmystery",
      "#hindistories",
      "#kuldhara",
      "#horrorfacts",
      "#3amfiles",
      "#storytelling",
    ],
  },
  {
    name: "Dark World Mysteries",
    videoQuery: "dark ocean storm fog mystery night",
    stories: [
      {
        hook: "YE JAHAZ POORA THA. PAR INSAAN GAYAB.",
        script:
          "0-3s [SLAM YELLOW]: 'GHOST SHIP MARY CELESTE.'\nVO: '1872 me Atlantic Ocean me ek jahaz tairta mila — bilkul sahi salamat.'\n3-12s [CUT]: 'NA KOI TOOFAN. NA KOI LAASH.'\nVO: 'Andar 6 mahine ka khana tha, sabka samaan tha... par ek bhi insaan nahi.'\n12-22s [TWIST]: 'AAKHIRI LOG ENTRY: 10 DIN PEHLE.'\nVO: 'Captain ki diary me sab normal likha tha. Aaj tak kisi ko nahi mila.'\n22-28s [CTA]: 'KYA HUA HOGA? COMMENT'",
        captionBody:
          "1872 me Mary Celeste jahaz bilkul theek haalat me mila, par poora crew hawa me gayab tha. Aaj tak duniya ka sabse bada samundari rahasya.",
        question: "Pirates, samundari toofan, ya kuch unexplained? Comment karo!",
      },
      {
        hook: "1977 ME SPACE SE EK SIGNAL AAYA.",
        script:
          "0-3s [SLAM YELLOW]: '72 SECONDS. PHIR KHAMOSHI.'\nVO: '15 August 1977 ko ek radio telescope ne space se ek itna strong signal pakda...'\n3-12s [CUT]: 'SCIENTIST NE LIKHA: WOW!'\nVO: 'Ye signal kisi natural planet ya star se nahi aa sakta tha.'\n12-22s [TWIST]: 'AAJ TAK DUBARA NAHI AAYA.'\nVO: '50 saal se scientists wahi jagah scan kar rahe hain — par sirf khamoshi.'\n22-28s [CTA]: 'ALIENS YA GLITCH? COMMENT'",
        captionBody:
          "The WOW! Signal (1977) — 72 seconds ka wo mystery radio signal jisne NASA aur astronomers ko hila kar rakh diya.",
        question: "Kya hum universe me akele hain? Comment your theory!",
      },
    ],
    hashtags: [
      "#worldmysteries",
      "#unsolved",
      "#darkfacts",
      "#scaryfacts",
      "#mysteryreels",
      "#spacefacts",
      "#3amfiles",
      "#hindireels",
    ],
  },
  {
    name: "Eerie Psychology & Twists",
    videoQuery: "dark silhouette shadows rain window night",
    stories: [
      {
        hook: "AAPKA DIMAG AAPSE JHOOT BOLTA HAI.",
        script:
          "0-3s [SLAM YELLOW]: 'CALL OF THE VOID.'\nVO: 'Kabhi unchai par khade hokar achanak laga — agar main kood jaun toh?'\n3-12s [CUT]: 'DARO MAT — TUM CRAZY NAHI HO.'\nVO: 'Psychology me ise Call of the Void kehte hain.'\n12-22s [TWIST]: 'YE TUMHE BACHANE KI TRICK HAI.'\nVO: 'Dimag danger ka shock simulate karta hai taaki tum peeche hat jao.'\n22-28s [CTA]: 'TUMNE YE FEEL KIYA HAI? COMMENT'",
        captionBody:
          "Kabhi balooni ya bridge par khade hokar ajeeb thought aaya hai? Psychology me ise 'Call of the Void' kehte hain.",
        question: "Sach batana — kya aapne kabhi ye feel kiya hai?",
      },
      {
        hook: "SOOTE WAQT SHARIR JAM KYUN JAATA HAI?",
        script:
          "0-3s [SLAM YELLOW]: 'AANKH KHULI. BODY LOCKED.'\nVO: 'Kabhi aisa hua hai — neend khul gayi, dimag jaag raha hai, par haath-pair nahi hil rahe?'\n3-12s [CUT]: 'YE BHOOT NAHI — SLEEP PARALYSIS HAI.'\nVO: 'Dimag dream mode se poori tarah bahar nahi nikla hota, isliye darawni shadows dikhti hain.'\n12-22s [TWIST]: 'ISKA 10-SECOND FIX.'\nVO: 'Chillane ki koshish mat karo — bas apni ek ungli hilane par focus karo.'\n22-28s [CTA]: 'KABHI HUA HAI? SAVE & COMMENT'",
        captionBody:
          "Raat ko aankh khulte hi body lock ho jaati hai? Ye Sleep Paralysis ka science aur uska simple fix hai.",
        question: "Kis-kis ke saath ye raat ko ho chuka hai? Comment!",
      },
    ],
    hashtags: [
      "#darkpsychology",
      "#psychologyfacts",
      "#mindblowingfacts",
      "#sleepparalysis",
      "#humanbrain",
      "#hindifacts",
      "#3amfiles",
      "#viralreels",
    ],
  },
  {
    name: "Dark Humor Plot Twists",
    videoQuery: "dark moody street lamp night city",
    stories: [
      {
        hook: "BHOOT NE MERA ROOM DEKHA AUR...",
        script:
          "0-3s [SLAM YELLOW]: 'RAAT 3 BAJE. EK AAWAAZ.'\nVO: 'Raat 3 baje mujhe laga mere bed ke neeche koi bhoot chhupa hai.'\n3-10s [CUT]: 'MAINE HIMMAT KARKE DEKHA.'\nVO: 'Maine bola — bhai rent half-half karle, itne mehenga flat me free nahi reh sakte.'\n10-18s [TWIST]: 'BHOOT RONE LAGA.'\nVO: 'Usne apna bag pack kiya aur bola — mujhe darr nahi lagana tha, tera wifi password chahiye tha.'\n18-24s [CTA]: 'TAG THAT FREELOADER FRIEND!'",
        captionBody:
          "Mehenga rent aur ek bhoot — dono me se zyada darawna kaun hai? 😂 Tag that friend jo bina rent ke rehta hai!",
        question: "Aap apne bhoot se rent lete ya wifi password dete?",
      },
      {
        hook: "MY BOSS SAID: WE ARE A FAMILY.",
        script:
          "0-3s [SLAM YELLOW]: 'WE ARE LIKE A FAMILY.'\nVO: 'Interview me boss ne bola — yahan sab family ki tarah rehte hain.'\n3-10s [CUT]: 'MAINE BHI SERIOUSLY LE LIYA.'\nVO: 'Toh maine bola — thik hai, iss mahine meri salary bhi pocket money ki tarah double kar do.'\n10-18s [TWIST]: 'HR NE MEETING BULA LI.'\nVO: 'Ab family mujhe ghar bhejne ki tayari kar rahi hai.'\n18-24s [CTA]: 'TAG YOUR OFFICE FRIEND!'",
        captionBody:
          "Jab company bolti hai 'we are like a family' — plot twist! 😂 Share karo apne office buddy ke saath!",
        question: "Aapke office me sabse bada family drama kya hai?",
      },
    ],
    hashtags: [
      "#darkhumor",
      "#hindijokes",
      "#plottwist",
      "#relatablereels",
      "#funnyreels",
      "#comedystory",
      "#corporatememes",
      "#viralcomedy",
    ],
  },
];

/**
 * Calculates an Instagram SEO & Virality score (0 - 100).
 */
export function calculateSeoScore(
  caption: string,
  hashtags: string[],
  ctaKeyword: string
): number {
  let score = 40;
  const firstLine = caption.split("\n")[0] || "";
  if (firstLine.length >= 20 && firstLine.length <= 125) score += 20;
  if (caption.includes("\n")) score += 10;
  if (
    caption.toLowerCase().includes(ctaKeyword.toLowerCase()) ||
    caption.toLowerCase().includes("comment")
  ) {
    score += 15;
  }
  if (hashtags.length >= 5 && hashtags.length <= 12) score += 15;
  else if (hashtags.length > 0) score += 7;
  return Math.min(100, score);
}

/**
 * Builds a public /api/media/card URL for a post.
 */
export function buildCardImageUrl(
  baseUrl: string,
  params: { title: string; subtitle: string; theme: string; badge: string }
): string {
  const cleanBase = (baseUrl || "http://localhost:3000").replace(/\/+$/, "");
  const qs = new URLSearchParams({
    title: params.title,
    subtitle: params.subtitle,
    theme: params.theme,
    badge: params.badge,
  });
  return `${cleanBase}/api/media/card?${qs.toString()}`;
}

/**
 * Generates `days` (default 30) of scheduled 3 AM FILES motion REELS.
 */
export function generateMonthSchedule(
  config: AutopilotConfig,
  existingPosts: ScheduledPost[],
  days = 30
): ScheduledPost[] {
  const scheduledTimes = existingPosts
    .filter((p) => p.status === "scheduled")
    .map((p) => new Date(p.scheduledFor).getTime());

  const latestMs =
    scheduledTimes.length > 0 ? Math.max(...scheduledTimes) : Date.now();
  const startDay = new Date(latestMs);
  startDay.setUTCHours(0, 0, 0, 0);
  startDay.setUTCDate(startDay.getUTCDate() + 1);

  const cta = (config.ctaKeyword || "PART 2").toUpperCase();
  const preferredHour = config.preferredHoursUtc?.[0] ?? 15; // 8:30 PM IST peak Reels hour

  const weightedThemes: ThemeBlueprint[] = [];
  for (const t of TRENDING_THEMES) {
    weightedThemes.push(t);
    if (config.winningTheme && t.name === config.winningTheme) {
      weightedThemes.push(t, t);
    }
  }

  const generated: ScheduledPost[] = [];
  const nowIso = new Date().toISOString();

  for (let i = 0; i < days; i++) {
    const theme = weightedThemes[i % weightedThemes.length];
    const story = theme.stories[i % theme.stories.length];

    const postDate = new Date(startDay);
    postDate.setUTCDate(startDay.getUTCDate() + i);
    postDate.setUTCHours(preferredHour, 0, 0, 0);

    const caption = `${story.hook} 🕯️

${story.captionBody}

👇 ${story.question}
Follow @3amfiles for daily dark mysteries & twist stories (Ep ${i + 1})!`;

    const hashtags = theme.hashtags.slice(0, 8);
    const seoScore = calculateSeoScore(caption, hashtags, cta);
    const mediaUrl = `${(config.publicBaseUrl || "https://example.com").replace(/\/+$/, "")}/reels/pending-${i + 1}.mp4`;

    generated.push({
      id: `reel_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      mediaType: "REELS",
      mediaUrl,
      theme: theme.name,
      hook: story.hook,
      script: story.script,
      videoSearchQuery: theme.videoQuery,
      motionStyle:
        "Dark Noir 9:16 motion + fog/vignette + stacked yellow/white kinetic subtitles + heartbeat SFX",
      audioVibe: "Deep eerie ambient drone / subtle heartbeat riser",
      caption,
      hashtags,
      seoScore,
      scheduledFor: postDate.toISOString(),
      status: "scheduled",
      createdAt: nowIso,
    });
  }

  return generated;
}

/**
 * Analyzes published Reels' engagement, finds the winning storytelling theme,
 * and optimizes future scheduled Reels' SEO, hashtags, and comment hooks.
 */
export function analyzeAndOptimizeQueue(
  posts: ScheduledPost[],
  config: AutopilotConfig
): {
  updatedPosts: ScheduledPost[];
  insight: Omit<OptimizationInsight, "id" | "timestamp">;
  winningTheme: string;
} {
  const published = posts.filter((p) => p.status === "published");
  const themeScores = new Map<string, { total: number; count: number }>();

  for (const p of published) {
    const theme = p.theme || TRENDING_THEMES[0].name;
    const engagement =
      (p.likesCount || 0) + (p.commentsCount || 0) * 3 + (p.reachCount || 0) * 0.05;
    const effectiveScore = engagement > 0 ? engagement : 25;
    const prev = themeScores.get(theme) || { total: 0, count: 0 };
    themeScores.set(theme, {
      total: prev.total + effectiveScore,
      count: prev.count + 1,
    });
  }

  let winningTheme = config.winningTheme || TRENDING_THEMES[0].name;
  let bestAvg = -1;

  for (const [theme, stats] of themeScores.entries()) {
    const avg = stats.total / stats.count;
    if (avg > bestAvg) {
      bestAvg = avg;
      winningTheme = theme;
    }
  }

  const winningBlueprint =
    TRENDING_THEMES.find((t) => t.name === winningTheme) || TRENDING_THEMES[0];
  const cta = (config.ctaKeyword || "LINK").toUpperCase();
  let postsUpdated = 0;
  const nowIso = new Date().toISOString();

  const updatedPosts = posts.map((post) => {
    if (post.status !== "scheduled") return post;

    const currentScore =
      post.seoScore ?? calculateSeoScore(post.caption, post.hashtags, cta);
    if (currentScore >= 95 && post.optimizedAt) {
      return post;
    }

    let newCaption = post.caption;
    if (!newCaption.toLowerCase().includes(cta.toLowerCase())) {
      newCaption = `${newCaption}\n\nComment "${cta}" below to get the free resource in your DMs!`;
    }

    const mergedTags = Array.from(
      new Set([...post.hashtags, ...winningBlueprint.hashtags])
    ).slice(0, 8);

    const newScore = calculateSeoScore(newCaption, mergedTags, cta);
    postsUpdated++;

    return {
      ...post,
      caption: newCaption,
      hashtags: mergedTags,
      seoScore: newScore,
      optimizedAt: nowIso,
    };
  });

  const avgEngagement = bestAvg > 0 ? Number(bestAvg.toFixed(1)) : 0;
  const summary =
    published.length > 0
      ? `Analyzed ${published.length} published Reel(s). Winning theme: "${winningTheme}" (avg score ${avgEngagement}). Upgraded SEO & hashtags on ${postsUpdated} upcoming Reel(s).`
      : `Baseline 3 AM FILES SEO & hashtag optimization applied to ${postsUpdated} upcoming Reel(s). Waiting for first live metrics.`;

  return {
    updatedPosts,
    winningTheme,
    insight: {
      winningTheme,
      avgEngagement,
      postsUpdated,
      summary,
    },
  };
}

/**
 * Returns true if remaining scheduled posts are below the replenishment threshold.
 */
export function needsReplenishment(
  posts: ScheduledPost[],
  thresholdDays: number
): boolean {
  const upcomingCount = posts.filter((p) => p.status === "scheduled").length;
  return upcomingCount < thresholdDays;
}
