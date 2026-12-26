/* ─────────────────────────────────────────────────────────────
   Everything on the site that is yours lives in this file.
   Put clips and stills in /media, then edit the entries below.

   Each project:
     slug     short name used in the link: lowercase letters, digits, hyphens
     title    shown large everywhere
     home     optional: a different name for the homepage only, like the file name in your caption
     client   the person or organization the film is about. It shows at the bottom middle of the homepage
     type     one of the three in "types" below. It is the filter in the archive
     length   running time as text
     grade    the project's colour; it tints the site while the project is on screen
     clip     short silent loop (MP4, 5 to 10 seconds, about 1280px wide)
     still    poster image (JPG)
     film     optional: the full film as an MP4 in /media
     youtube  optional: YouTube video ID. Or  vimeo: "ID"  or  vimeo: "ID/hash"
     watch    optional: ["Site name", "link"], shown as a "Watch on ..." link when the full film lives elsewhere
     about    optional: a sentence or two
     credits  optional: [["Role", "Name"], ...]

   "showreel" plays full screen from the contact page. It runs the short clips of the
   projects you list, in that order. Leave the list empty and the showreel goes away.
   A project can have its own showreel clip:  reel: "media/…mp4"

   "pictures" are the ones that turn over on the contact page. Upright ones look best there:
   behind the scenes photos would suit it well.

   "opening" are the pictures that fill the screen while the site loads. Use big, sharp ones,
   at least 1600 pixels wide.

   "work" is the All work page: every post, newest first, with its Instagram caption.
     type     the archive filter, as above. Leave it empty ("") and the post stays on All work but out of the archive
     link     where the post lives. Or  project: "slug"  to open one of the projects above
     slug     optional: gives the post its own page here. Add clip, still, stills, film and watch as for a project
     at       optional: seconds into the film where the preview starts, when there is no clip
     shape    optional: "9/16" or "4/3" for films that are not widescreen
     still    optional: leave it out and the tile shows the title on the grade colour
   ───────────────────────────────────────────────────────────── */
window.SITE = {
  name: "nilu.mov",
  description: "Film portfolio of nilu.mov.",
  email: "everestproductions95@gmail.com",
  location: "",                    // e.g. "City, Country"
  headline: "Let’s make a film.",
  links: [
    ["Instagram", "@nilu.mov", "https://www.instagram.com/nilu.mov/"],
    ["TikTok", "@nilu_mov", "https://www.tiktok.com/@nilu_mov"],   // placeholder: TikTok has no account by this name yet, so put the right one here
    ["YouTube", "niludotmov", "https://www.youtube.com/@nilumov"],
  ],
  types: ["Athlete film", "Documentary", "Event film"],   // the archive filters, in this order
  showreel: { length: "0:49", films: ["motor-city", "everest-documentary", "halo", "gtu-x", "anvith", "gtu-xii", "aau-2026", "junior-olympics"] },
  pictures: ["media/contact-junior-olympics-1.jpg", "media/contact-everest-documentary-1.jpg", "media/contact-motor-city-1.jpg", "media/contact-halo-1.jpg", "media/contact-gtu-x-1.jpg", "media/contact-junior-olympics-2.jpg", "media/contact-aau-2026-1.jpg", "media/contact-everest-documentary-2.jpg", "media/contact-anvith-1.jpg", "media/contact-gtu-xii-1.jpg", "media/contact-junior-olympics-3.jpg", "media/contact-halo-2.jpg", "media/contact-junior-olympics-4.jpg", "media/contact-aau-2026-2.jpg"],
  opening: ["media/open-junior-olympics.jpg", "media/open-motor-city.jpg", "media/open-halo.jpg", "media/open-gtu-x.jpg", "media/open-aau-2026.jpg", "media/open-anvith.jpg", "media/open-gtu-xii.jpg"],
  projects: [
    { slug: "everest-documentary", title: "Everest Documentary", client: "Everest Taekwondo", type: "Documentary", length: "11:43", grade: "#7fb0ff",
      clip: "media/everest.mp4", reel: "media/everest-reel.mp4", still: "media/everest-1.jpg", stills: ["media/everest-2.jpg", "media/everest-3.jpg"], youtube: "ExH_tQEaua0" },
    { slug: "halo", title: "Halo", home: "halotkd.mov", client: "Halo", type: "Athlete film", length: "1:09", grade: "#ff6a4d",
      clip: "media/halo.mp4", still: "media/halo.jpg", film: "media/halo-film.mp4", watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DbUTHjqsGid/"],
      stills: ["media/halo-2.jpg", "media/halo-3.jpg"], about: "whooo!!!" },
    { slug: "anvith", title: "Anvith", home: "anvithtkd.mov", client: "Anvith", type: "Athlete film", length: "2:09", grade: "#f0b878",
      clip: "media/anvith.mp4", still: "media/anvith-1.jpg", film: "media/anvith-film.mp4", stills: ["media/anvith-2.jpg", "media/anvith-3.jpg"], watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/Daq1wHJNmB2/"],
      about: "junior + senior national champ🥇" },
    { slug: "gtu-x", title: "GTU X", home: "gtux.mov", client: "Great Lakes Taekwondo United", type: "Event film", length: "2:01", grade: "#e8dfcf",
      clip: "media/gtu-x.mp4", still: "media/gtu-x.jpg", film: "media/gtu-x-film.mp4", watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DT-mh3IDEXZ/"],
      stills: ["media/gtu-x-2.jpg", "media/gtu-x-3.jpg"], about: "had a blast making this. ty @gtutkd for the opportunity. 🫶🏼" },
    { slug: "gtu-xii", title: "GTU XII", home: "gtuxii.mov", client: "Great Lakes Taekwondo United", type: "Event film", length: "1:49", grade: "#b7a2ff",
      clip: "media/gtu-xii.mp4", still: "media/gtu-xii-1.jpg", stills: ["media/gtu-xii-2.jpg", "media/gtu-xii-3.jpg"], film: "media/gtu-xii-film.mp4",
      about: "brand new day", credits: [["Director", "Nilesh Shrestha"]] },
    { slug: "junior-olympics", title: "Junior Olympics", home: "aauttuno.mov", client: "AAU Taekwondo", type: "Event film", length: "1:30", grade: "#8fe6d8",
      clip: "media/junior-olympics.mp4", still: "media/junior-olympics-1.jpg", film: "media/junior-olympics-film.mp4", stills: ["media/junior-olympics-2.jpg", "media/junior-olympics-3.jpg"], watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DbugdMYJmQj/"],
      about: "same competition. same results. new edit." },
    { slug: "aau-2026", title: "AAU 2026", home: "aautkdms26.mov", client: "AAU Taekwondo", type: "Event film", length: "1:43", grade: "#9ad4f5",
      clip: "media/aau-2026.mp4", still: "media/aau-2026-1.jpg", stills: ["media/aau-2026-2.jpg", "media/aau-2026-3.jpg"], film: "media/aau-2026-film.mp4",
      about: "more to come... in due time... only the beginning..." },
    { slug: "motor-city", title: "Motor City", home: "motorcityregion6.mov", client: "Motor City Open", type: "Event film", length: "1:25", grade: "#ff9ec6",
      clip: "media/motor-city.mp4", still: "media/motor-city.jpg", film: "media/motor-city-film.mp4", watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DZ-TgUSSQ87/"],
      stills: ["media/motor-city-2.jpg", "media/motor-city-3.jpg"], about: "its nationals season…" },
  ],
  work: [
    { title: "gtuxiii.mov", client: "Great Lakes Taekwondo United", type: "Event film", length: "0:56", date: "Dec 25, 2026", caption: "merry christmas!!\nraris and rovers…", slug: "gtu-xiii", clip: "media/gtu-xiii.mp4", still: "media/gtu-xiii-1.jpg", stills: ["media/gtu-xiii-2.jpg", "media/gtu-xiii-3.jpg"], film: "media/gtu-xiii-film.mp4", watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DhYZ65Hs8mX/"], grade: "#ff5a4f" },
    { title: "Team Champions camp", type: "Event film", length: "0:23", date: "Nov 3, 2026", caption: "thank you @teamchampionsusa for the awesome camp!!", slug: "camp", clip: "media/camp.mp4", film: "media/camp-film.mp4", at: 11, shape: "4/3", watch: ["Instagram", "https://www.instagram.com/nilu.wrld/reel/DfSUqsVsimU/"], still: "media/work-camp.jpg", grade: "#3fa9f5" },
    { title: "everesttrailer.mov", type: "Documentary", length: "0:36", date: "Oct 26, 2026", caption: "out now. link in bio", slug: "everesttrailer", clip: "media/everesttrailer.mp4", film: "media/everesttrailer-film.mp4", at: 17, watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/De9x4tNPKr7/"], still: "media/work-everesttrailer.jpg", grade: "#7fb0ff" },
    { title: "Everest Documentary", type: "Documentary", length: "11:43", project: "everest-documentary" },
    { title: "bajillion dollar setup, 1", type: "", length: "0:35", date: "Oct 25, 2026", caption: "bajillion dollar setup btw 🫩✌🏼", slug: "setup1", clip: "media/setup1.mp4", film: "media/setup1-film.mp4", at: 3, shape: "9/16", watch: ["Instagram", "https://www.instagram.com/nilu.wrld/reel/De73_BosZdo/"], still: "media/work-setup1.jpg", grade: "#4cc76a" },
    { title: "bajillion dollar setup, 2", type: "", length: "0:32", date: "Oct 25, 2026", caption: "bajillion dollar setup btw 🫩✌🏼", slug: "setup2", clip: "media/setup2.mp4", film: "media/setup2-film.mp4", at: 3, shape: "9/16", watch: ["Instagram", "https://www.instagram.com/nilu.wrld/reel/De7wtQ3MuhC/"], still: "media/work-setup2.jpg", grade: "#f0b878" },
    { title: "gtuxii.mov", type: "Event film", length: "1:49", date: "Aug 31, 2026", caption: "brand new day", project: "gtu-xii" },
    { title: "aauttuno.mov [remastered]", type: "Event film", length: "1:30", date: "Aug 6, 2026", caption: "same competition. same results. new edit.", project: "junior-olympics" },
    { title: "aauttquatro.mov", type: "Event film", length: "0:36", date: "Aug 3, 2026", caption: "Competition Day 4 Recap. 🥋🔥\n\nAnother full day of competition, big moments, and incredible performances on the mats.\n\nAAU Taekwondo continues to bring the energy in Iowa. 🇺🇸", slug: "aauttquatro", clip: "media/aauttquatro.mp4", film: "media/aauttquatro-film.mp4", at: 19, watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DblPjsXB-A8/"], still: "media/work-aauttquatro.jpg", grade: "#9ad4f5" },
    { title: "aautttres.mov", type: "Event film", length: "0:41", date: "Aug 1, 2026", caption: "Competition Day 3. 🔥🥋\n\nSenior Sparring & Sport Poomsae take center stage yesterday. Today goes to Cadet and Junior olympic sparring.\n\nThe intensity is up. Let’s go, AAU! 🇺🇸", slug: "aautttres", clip: "media/aautttres.mp4", film: "media/aautttres-film.mp4", at: 36, watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DbgCD0HJbxi/"], still: "media/work-aautttres.jpg", grade: "#ff6a4d" },
    { title: "aauttdos.mov", type: "Event film", length: "0:47", date: "Jul 31, 2026", caption: "Competition Day 2. 🥋🔥\n\nSport Poomsae. Point Sparring. Was crazy. Senior Olympic Sparring takes the day today.\n\nAAU is taking over Iowa. 🇺🇸", slug: "aauttdos", clip: "media/aauttdos.mp4", film: "media/aauttdos-film.mp4", at: 4, watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DbdP4uWtRDG/"], still: "media/work-aauttdos.jpg", grade: "#9ad4f5" },
    { title: "aauttsu.mov", type: "Event film", length: "0:34", date: "Jul 29, 2026", caption: "Day 1 is here. 🥋🔥\n\nThe mats are down. The venue is ready. The countdown is over.\n\nWelcome to the AAU Team Trials & Junior Olympic Games. Today, athletes from across the country step onto the mat with one goal: earn their spot and leave everything out there.\n\nAAU is taking over Iowa. 🇺🇸\n\nGood luck to every athlete, coach, and family. Let’s make Day 1 one to remember.", slug: "aauttsu", clip: "media/aauttsu.mp4", film: "media/aauttsu-film.mp4", at: 1, watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DbYFu_tNKWn/"], still: "media/work-aauttsu.jpg", grade: "#7fb0ff" },
    { title: "halotkd.mov", type: "Athlete film", length: "1:09", date: "Jul 27, 2026", caption: "whooo!!!", project: "halo" },
    { title: "anvithtkd.mov", type: "Athlete film", length: "2:09", date: "Jul 11, 2026", caption: "junior + senior national champ🥇", project: "anvith" },
    { title: "etxpur.mov", type: "Athlete film", length: "0:38", date: "Jun 28, 2026", caption: "EVEREST TURNT WHAT ELSE", slug: "etxpur", clip: "media/etxpur.mp4", film: "media/etxpur-film.mp4", at: 9, watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DaI9UvPvC3D/"], still: "media/work-etxpur.jpg", grade: "#ff9ec6" },
    { title: "motorcityregion6.mov", type: "Event film", length: "1:25", date: "Jun 24, 2026", caption: "its nationals season…", project: "motor-city" },
    { title: "gtuxi.mov", type: "Event film", length: "2:18", date: "May 24, 2026", caption: "back to where it all started.", link: "https://www.instagram.com/nilu.mov/reel/DYu4hQvvdIU/", still: "media/work-gtuxi.jpg", grade: "#f0d060" },
    { title: "aautkdms26.mov", type: "Event film", length: "1:43", date: "Mar 20, 2026", caption: "more to come... in due time... only the beginning...", project: "aau-2026" },
    { title: "gtux.mov", type: "Event film", length: "2:01", date: "Jan 26, 2026", caption: "had a blast making this. ty @gtutkd for the opportunity. 🫶🏼", project: "gtu-x" },
    { title: "올림피아.mov", type: "Event film", length: "2:32", date: "Nov 26, 2025", slug: "olympia", clip: "media/olympia.mp4", film: "media/olympia-film.mp4", at: 99, watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DRiIR5zD-BU/"], still: "media/work-olympia.jpg", grade: "#4cc76a" },
    { title: "gtu8.mov", type: "Event film", length: "5:40", date: "Aug 27, 2025", caption: "s/o @srhgrbt for the song recs. gl at muju🍀", slug: "gtu8", clip: "media/gtu8.mp4", film: "media/gtu8-film.mp4", at: 165, watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DN3DZIQ4tHP/"], still: "media/work-gtu8.jpg", grade: "#8fe6d8" },
    { title: "gtu7.mov", type: "Event film", length: "4:33", date: "Apr 13, 2025", slug: "gtu7", clip: "media/gtu7.mp4", film: "media/gtu7-film.mp4", at: 96, watch: ["Instagram", "https://www.instagram.com/nilu.mov/reel/DIaCsB3MddV/"], still: "media/work-gtu7.jpg", grade: "#ff5a4f" },
  ],
};
