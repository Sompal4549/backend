import { image, link, page, section, text } from "../sitePages.fields";

/**
 * Website "/media/social-media-reels" (components/media-social/*): the Media Archive's "Social Media & Reels" page.
 * Only the page's own words and photo are edited here. The posts, videos and news reports on it come by themselves
 * from Admin → Media Feed (the automatic sync, plus links an admin adds there).
 */
export const mediaSocialReelsPage = page({
  key: "mediaSocialReels",
  title: "Social Media & Reels",
  path: "/media/social-media-reels",
  seo: {
    metaTitle: "Social Media & Reels | Moksha Voyage",
    metaDescription:
      "Short videos, social posts, community discussions and news reports about Moksha Voyage, in one place.",
    h1Tag: "Social Media & Reels",
    breadcrumbName: "Social Media & Reels",
  },
  sections: {
    hero: section({
      name: "Hero",
      fields: {
        eyebrow: text(60),
        title: text(120),
        description: text(300),
        buttonLabel: text(40),
        buttonHref: link(),
        image: image(),
        imageAlt: text(200),
      },
      defaults: {
        eyebrow: "MEDIA ARCHIVE",
        title: "Social Media & Reels",
        description: "Browse short videos, social posts and community discussions about Moksha Voyage.",
        buttonLabel: "Explore Posts",
        buttonHref: "#posts",
        image: "/images/media/social-hero.webp",
        imageAlt: "A phone on a tripod recording a video at an exhibition",
      },
    }),
    posts: section({
      name: "Social Posts",
      fields: {
        title: text(120),
        searchPlaceholder: text(60),
        allLabel: text(30),
        shortLabel: text(30),
        youtubeLabel: text(30),
        xLabel: text(30),

        linkedinLabel: text(30),
        communityLabel: text(30),
        officialLabel: text(30),
        // the small line above each title, by kind of post
        shortMeta: text(40),
        videoMeta: text(40),
        officialVideoMeta: text(40),
        xMeta: text(40),
        threadMeta: text(40),
        postMeta: text(40),
        instagramMeta: text(40),
        facebookMeta: text(40),
        linkedinMeta: text(40),
        podcastMeta: text(40),
        reelSuffix: text(40),
        likesLabel: text(40),
        commentsLabel: text(40),
        repliesLabel: text(40),
        sharesLabel: text(40),
        repostsLabel: text(40),
        viewsLabel: text(40),
        // the button on each card
        watchReelLabel: text(30),
        watchVideoLabel: text(30),
        viewPostLabel: text(30),
        viewThreadLabel: text(30),

        listenLabel: text(30),
        shareLabel: text(30),
        copiedText: text(60),
        loadMoreLabel: text(40),
        emptyText: text(160),
      },
      defaults: {
        title: "Social Posts, Videos & Discussions",
        searchPlaceholder: "Search posts",
        allLabel: "All posts",
        shortLabel: "Short videos",
        youtubeLabel: "YouTube",
        xLabel: "X",

        linkedinLabel: "LinkedIn",
        communityLabel: "Community",
        officialLabel: "Official",
        shortMeta: "Web reel",
        videoMeta: "YouTube",
        officialVideoMeta: "Official YouTube video",
        xMeta: "X post",
        threadMeta: "Community discussion",
        postMeta: "Social post",
        instagramMeta: "Instagram",
        facebookMeta: "Facebook",
        linkedinMeta: "LinkedIn",
        podcastMeta: "Podcast",
        reelSuffix: "reel",
        likesLabel: "Likes",
        commentsLabel: "Comments",
        repliesLabel: "Replies",
        sharesLabel: "Shares",
        repostsLabel: "Reposts",
        viewsLabel: "Views",
        watchReelLabel: "Watch Reel",
        watchVideoLabel: "Watch Video",
        viewPostLabel: "View Post",
        viewThreadLabel: "View Thread",

        listenLabel: "Listen",
        shareLabel: "Share",
        copiedText: "Link copied",
        loadMoreLabel: "Show More Posts",
        emptyText: "No posts found. Try another tab or search.",
      },
    }),
    news: section({
      name: "Related News Reports",
      fields: {
        title: text(120),
        subtitle: text(200),
        readLabel: text(30),
        viewAllLabel: text(40),
        // empty: the button shows the rest of the reports on this page
        viewAllHref: link(),
      },
      defaults: {
        title: "Related News Reports",
        subtitle: "Read how news outlets covered Moksha Voyage.",
        readLabel: "Read Report",
        viewAllLabel: "View All Digital News",
        viewAllHref: "",
      },
    }),
    back: section({
      name: "Back Link",
      fields: { label: text(60), href: link() },
      defaults: { label: "Back to Media Archive", href: "/media" },
    }),
  },
});
