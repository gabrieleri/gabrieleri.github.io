# FantaYouPong case study sources

The images show the participant app as published in the [Italian App Store listing](https://apps.apple.com/it/app/fantayoupong/id6751298249).

| Store capture | Original | Website export |
| --- | --- | --- |
| Lineup editor | [02-formazione.jpg](store-originals/02-formazione.jpg) | [fantayoupong-lineup.webp](../../../src/assets/projects/fantayoupong-lineup.webp) |
| Matchday scorecard | [04-pagelle-giornata.jpg](store-originals/04-pagelle-giornata.jpg) | [fantayoupong-scores.webp](../../../src/assets/projects/fantayoupong-scores.webp) |

The WebP exports are resized, metadata-stripped versions. The homepage, case study hero and social preview crop the two captures for presentation. The architecture diagram is an editorial illustration of the documented components. The project logo and portfolio portrait are held separately from the store captures.

The engineering decision is supported by the [public Flutter client](https://github.com/Fanta-YouPong/fyp), the [lineup service](https://github.com/Fanta-YouPong/fyp/blob/02b4cd4c9e13e5c7cff18b7f87e186429ef76944/lib/features/team/services/lineup_service.dart) and its [save regression tests](https://github.com/Fanta-YouPong/fyp/blob/02b4cd4c9e13e5c7cff18b7f87e186429ef76944/test/lineup_save_race_test.dart). Distribution is documented on the [official product site](https://fantayoupong.it/) and [Google Play](https://play.google.com/store/apps/details?id=com.mav.fyp).
