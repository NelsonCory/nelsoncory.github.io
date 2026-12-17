---
title: "Post: Modified Date"
last_modified_at: 2016-03-09T16:20:02-05:00
categories:
  - Blog
tags:
  - Post Formats
  - readability
  - standard
---

This post has been updated and should show a modified date if used in a layout.

All children, except one, grow up. They soon know that they will grow up, and the way Wendy knew was this. One day when she was two years old she was playing in a garden, and she plucked another flower and ran with it to her mother. I suppose she must have looked rather delightful, for Mrs. Darling put her hand to her heart and cried, "Oh, why can't you remain like this for ever!" This was all that passed between them on the subject, but henceforth Wendy knew that she must grow up. You always know after you are two. Two is the beginning of the end.

<div id="red-circle"></div>

<script type="module">
import * as Phaser from "https://cdn.jsdelivr.net/npm/phaser@3/dist/phaser.esm.js";

  import RedCircleScene from "{{ '../_interactables/pcg_planet/pcg_planet_main.js' | relative_url }}";

  new Phaser.Game({
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: "red-circle",
    backgroundColor: "#1d1d1d",
    scene: RedCircleScene
  });
</script>