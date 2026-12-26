# NUMBERS — where every number in the story files comes from

Made by `node docs/story/scripts/fill-talk.mjs --numbers` on 2026-12-22. Do not edit by hand: rerun the script.
Data folder: IA_READER_DIR (files below are relative to it; "@repo/" files are in this repo). Stats made: 2026-12-19.
Nothing is typed into the story files: each double-brace placeholder is read from the file and key shown here.

| Placeholder | Value now | Data file | Operation + key path | Used in |
|---|---|---|---|---|
| ai_checked_total | 18,039 | @repo/data/live/stats.json | get ai_checked_total | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, FORM, QA, VIDEO-v2, VIDEO-v3, cards.src.html |
| ai_spend_usd | 152.4 | out/stats.json | get ai_spend_usd_logged | QA |
| aic_cant_hi | 77 | out/stats.json | get museums.AIC.random_sample.cant_tell_95ci_pct.1 | QA |
| aic_cant_lo | 68 | out/stats.json | get museums.AIC.random_sample.cant_tell_95ci_pct.0 | QA |
| aic_cant_tell_pct | 73 | out/stats.json | get museums.AIC.random_sample.final_label_pct.Can't tell | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, QA, VIDEO-v2, VIDEO-v3, cards.src.html |
| aic_dec_hi | 50.3 | @repo/data/live/stats.json | get museums.0.sample.decidable_gap.hi | DEVPOST |
| aic_dec_k | 51 | @repo/data/live/stats.json | get museums.0.sample.decidable_gap.k | DEVPOST |
| aic_dec_lo | 33.1 | @repo/data/live/stats.json | get museums.0.sample.decidable_gap.lo | DEVPOST |
| aic_dec_n | 123 | @repo/data/live/stats.json | get museums.0.sample.decidable_gap.n | DEVPOST |
| aic_dec_pct | 41.5 | @repo/data/live/stats.json | get museums.0.sample.decidable_gap.pct | DEVPOST |
| aic_gap_between_k | 1 | @repo/data/live/stats.json | get museums.0.sample.gap_between.k | DEVPOST |
| aic_gap_hi | 14.6 | out/stats.json | get museums.AIC.random_sample.has_gap_95ci_pct.1 | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, QA, cards.src.html |
| aic_gap_lo | 8.7 | out/stats.json | get museums.AIC.random_sample.has_gap_95ci_pct.0 | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, QA, cards.src.html |
| aic_gap_pct | 11.3 | out/stats.json | get museums.AIC.random_sample.final_label_pct.Has a gap | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, QA, VIDEO-v3, cards.src.html |
| aic_gap_whole_k | 50 | @repo/data/live/stats.json | get museums.0.sample.gap_whole.k | DEVPOST |
| aic_sample_n | 450 | out/stats.json | get museums.AIC.random_sample.n | DEVPOST, QA, VIDEO-v3, cards.src.html |
| casket_gap_first | 1933 | out/look_closer.json | get id=cma-120924.gap_years.0 | TALK, TALK-7min, TALK-6-30, TALK-5min |
| casket_gap_last | 1940 | out/look_closer.json | get id=cma-120924.gap_years.-1 | TALK, TALK-7min, TALK-6-30, TALK-5min |
| casket_name | Hermann Goldschmidt | out/look_closer.json | get id=cma-120924.matches.0.matchedName | TALK, TALK-7min, TALK-6-30, TALK-5min, QA |
| casket_sentence | 1941: Hermann Goldschmidt (London, England), sold to the Cleveland Museum of Art, 1941. | out/look_closer.json | get id=cma-120924.matches.0.provenanceSentence | TALK, TALK-7min, TALK-6-30, TALK-5min |
| casket_title | Writing Casket | out/look_closer.json | get id=cma-120924.matches.0.title | TALK, TALK-7min, TALK-6-30, TALK-5min, QA |
| cma_cant_hi | 93 | out/stats.json | get museums.CMA.random_sample.cant_tell_95ci_pct.1 | QA |
| cma_cant_lo | 86 | out/stats.json | get museums.CMA.random_sample.cant_tell_95ci_pct.0 | QA |
| cma_cant_tell_pct | 90 | out/stats.json | get museums.CMA.random_sample.final_label_pct.Can't tell | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, FORM, QA, VIDEO-v2, VIDEO-v3, cards.src.html |
| cma_dec_hi | 60.8 | @repo/data/live/stats.json | get museums.1.sample.decidable_gap.hi | DEVPOST |
| cma_dec_k | 13 | @repo/data/live/stats.json | get museums.1.sample.decidable_gap.k | DEVPOST |
| cma_dec_lo | 27.4 | @repo/data/live/stats.json | get museums.1.sample.decidable_gap.lo | DEVPOST |
| cma_dec_n | 30 | @repo/data/live/stats.json | get museums.1.sample.decidable_gap.n | DEVPOST |
| cma_dec_pct | 43.3 | @repo/data/live/stats.json | get museums.1.sample.decidable_gap.pct | DEVPOST |
| cma_flag_cant_tell | 384 | results/museum-flags-compare.json | get final_label_counts.Can't tell | QA |
| cma_flag_checked | 463 | results/museum-flags-compare.json | get ai_checked | DEVPOST, QA |
| cma_flag_fd_pct | 13 | results/museum-flags-compare.json | ratio final_label_counts.Fully documented , ai_checked | TALK, TALK-7min, TALK-6-30, QA |
| cma_flag_fully_doc | 59 | results/museum-flags-compare.json | get final_label_counts.Fully documented | QA |
| cma_flag_gap_or_seizure | 20 | results/museum-flags-compare.json | get has_gap_or_seizure | TALK, DEVPOST, QA |
| cma_flag_hi | 6.6 | results/museum-flags-compare.json | get has_gap_or_seizure_95ci_pct.1 | QA |
| cma_flag_lo | 2.8 | results/museum-flags-compare.json | get has_gap_or_seizure_95ci_pct.0 | QA |
| cma_flag_pct | 4.3 | results/museum-flags-compare.json | get has_gap_or_seizure_pct | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, FORM, QA |
| cma_flagged_in_scope | 463 | results/museum-flags-compare.json | get cma_flagged_in_scope | TALK, TALK-7min, TALK-6-30, QA |
| cma_gap_between_k | 3 | @repo/data/live/stats.json | get museums.1.sample.gap_between.k | DEVPOST |
| cma_gap_hi | 7.3 | out/stats.json | get museums.CMA.random_sample.has_gap_95ci_pct.1 | DEVPOST, QA |
| cma_gap_lo | 2.5 | out/stats.json | get museums.CMA.random_sample.has_gap_95ci_pct.0 | DEVPOST, QA |
| cma_gap_pct | 4.3 | out/stats.json | get museums.CMA.random_sample.final_label_pct.Has a gap | TALK, TALK-7min, TALK-6-30, DEVPOST, QA, cards.src.html |
| cma_gap_whole_k | 10 | @repo/data/live/stats.json | get museums.1.sample.gap_whole.k | DEVPOST |
| cma_sample_n | 300 | out/stats.json | get museums.CMA.random_sample.n | DEVPOST, QA |
| definite_agree | 12 | results/agreement.json | get headline_spec_set_random_60.definite_labels_agree | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, QA |
| definite_n | 16 | results/agreement.json | get headline_spec_set_random_60.works_where_either_path_gave_definite_label | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, QA |
| dropped_not_verbatim | 0 | results/agreement.json | get heldout_all_90.ai_events_dropped_not_verbatim | DEVPOST, QA |
| explore_museums | 6 | @repo/data/live/explore.json | len museums | TALK, QA |
| explore_sample_total | 1,950 | @repo/data/live/explore.json | sumlen museums.0.works , museums.1.works , museums.2.works , museums.3.works , museums.4.works ,  | TALK, QA |
| heldout_agree_pct | 93 | results/agreement.json | get headline_spec_set_random_60.label_agreement_pct | DEVPOST, QA |
| heldout_n | 60 | results/agreement.json | get headline_spec_set_random_60.n | DEVPOST, QA |
| key_agree | 58 | results/answer-key.json | get product_vs_final_key.agree | TALK, DEVPOST, QA, cards.src.html |
| key_gap_agree | 14 | results/answer-key.json | get by_product_label.Has a gap.key_agrees | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, FORM, QA, VIDEO-v2, VIDEO-v3, cards.src.html |
| key_gap_said | 16 | results/answer-key.json | get by_product_label.Has a gap.product_said | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, FORM, QA, VIDEO-v2, VIDEO-v3, cards.src.html |
| key_gap_wrong | 2 | results/answer-key.json | get by_product_label.Has a gap.key_disagrees_with.Can't tell | DEVPOST, QA |
| key_n | 60 | results/answer-key.json | get n | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, FORM, QA, VIDEO-v2, VIDEO-v3, cards.src.html |
| look_n | 6 | out/look_closer.json | len  | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, QA, VIDEO-v2, VIDEO-v3, cards.src.html |
| mia_cant_tell_pct | 94 | out/stats.json | get museums.MIA.random_sample.final_label_pct.Can't tell | DEVPOST, cards.src.html |
| mia_gap_pct | 2.3 | out/stats.json | get museums.MIA.random_sample.final_label_pct.Has a gap | TALK, cards.src.html |
| mia_scope | 7,872 | out/stats.json | get museums.MIA.works_in_scope_with_text | DEVPOST |
| museum_count | 6 | @repo/data/live/stats.json | len scope | DEVPOST, FORM, QA, VIDEO-v2, VIDEO-v3, cards.src.html |
| nga_cant_hi | 87 | out/stats.json | get museums.NGA.random_sample.cant_tell_95ci_pct.1 | QA |
| nga_cant_lo | 78 | out/stats.json | get museums.NGA.random_sample.cant_tell_95ci_pct.0 | QA |
| nga_cant_tell_pct | 83 | out/stats.json | get museums.NGA.random_sample.final_label_pct.Can't tell | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, QA, VIDEO-v2, cards.src.html |
| nga_dec_hi | 27.5 | @repo/data/live/stats.json | get museums.2.sample.decidable_gap.hi | DEVPOST |
| nga_dec_k | 8 | @repo/data/live/stats.json | get museums.2.sample.decidable_gap.k | DEVPOST |
| nga_dec_lo | 8.0 | @repo/data/live/stats.json | get museums.2.sample.decidable_gap.lo | DEVPOST |
| nga_dec_n | 52 | @repo/data/live/stats.json | get museums.2.sample.decidable_gap.n | DEVPOST |
| nga_dec_pct | 15.4 | @repo/data/live/stats.json | get museums.2.sample.decidable_gap.pct | DEVPOST |
| nga_gap_between_k | 0 | @repo/data/live/stats.json | get museums.2.sample.gap_between.k | DEVPOST |
| nga_gap_hi | 5.2 | out/stats.json | get museums.NGA.random_sample.has_gap_95ci_pct.1 | TALK, DEVPOST, QA |
| nga_gap_lo | 1.4 | out/stats.json | get museums.NGA.random_sample.has_gap_95ci_pct.0 | TALK, DEVPOST, QA |
| nga_gap_pct | 2.7 | out/stats.json | get museums.NGA.random_sample.final_label_pct.Has a gap | TALK, TALK-7min, TALK-6-30, DEVPOST, QA, cards.src.html |
| nga_gap_whole_k | 8 | @repo/data/live/stats.json | get museums.2.sample.gap_whole.k | DEVPOST |
| nga_sample_n | 300 | out/stats.json | get museums.NGA.random_sample.n | DEVPOST, QA |
| puam_cant_tell_pct | 85 | out/stats.json | get museums.PUAM.random_sample.final_label_pct.Can't tell | DEVPOST, cards.src.html |
| puam_diff_hi | 2.7 | results/princeton-nazi-list-check.json | get difference_listed_minus_unlisted_points.has_gap_or_seizure.1 | TALK |
| puam_diff_lo | -2.1 | results/princeton-nazi-list-check.json | get difference_listed_minus_unlisted_points.has_gap_or_seizure.0 | TALK |
| puam_gap_pct | 2.0 | out/stats.json | get museums.PUAM.random_sample.final_label_pct.Has a gap | TALK, cards.src.html |
| puam_list_cant_pct | 93 | results/princeton-nazi-list-check.json | get all_listed.final_label_pct.Can't tell | DEVPOST |
| puam_list_hit | 17 | results/princeton-nazi-list-check.json | get all_listed.has_gap_or_seizure | DEVPOST |
| puam_list_n | 689 | results/princeton-nazi-list-check.json | get listed_in_scope | DEVPOST |
| puam_list_pct | 2.5 | results/princeton-nazi-list-check.json | get all_listed.has_gap_or_seizure_pct | TALK, TALK-7min, DEVPOST |
| puam_scope | 9,409 | out/stats.json | get museums.PUAM.works_in_scope_with_text | DEVPOST |
| puam_unlisted_pct | 1.9 | results/princeton-nazi-list-check.json | get random_sample_unlisted.has_gap_or_seizure_pct | TALK, TALK-7min |
| rijks_cant_tell_pct | 62 | out/stats.json | get museums.RIJKS.random_sample.final_label_pct.Can't tell | DEVPOST, cards.src.html |
| rijks_gap_pct | 2.0 | out/stats.json | get museums.RIJKS.random_sample.final_label_pct.Has a gap | TALK, cards.src.html |
| rijks_sample_n | 300 | out/stats.json | get museums.RIJKS.random_sample.n | DEVPOST |
| seizure_total | 34 | out/stats.json | sumlen museums.AIC.verified_seizure_mentions , museums.CMA.verified_seizure_mentions , museums.NG | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, QA |
| unflag_fd_pct | 5 | results/museum-flags-compare.json | ratio cma_random_sample_not_flagged.final_label_counts.Fully documented , cma_random_sample_not_ | TALK, TALK-7min, TALK-6-30, QA |
| unflag_hi | 7.5 | results/museum-flags-compare.json | wilson_hi cma_random_sample_not_flagged.has_gap_or_seizure , cma_random_sample_not_flagged.n | QA |
| unflag_hit | 13 | results/museum-flags-compare.json | get cma_random_sample_not_flagged.has_gap_or_seizure | QA |
| unflag_lo | 2.6 | results/museum-flags-compare.json | wilson_lo cma_random_sample_not_flagged.has_gap_or_seizure , cma_random_sample_not_flagged.n | QA |
| unflag_n | 290 | results/museum-flags-compare.json | get cma_random_sample_not_flagged.n | QA |
| unflag_pct | 4.5 | results/museum-flags-compare.json | ratio cma_random_sample_not_flagged.has_gap_or_seizure , cma_random_sample_not_flagged.n | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, FORM, QA |
| works_in_scope | 72,352 | @repo/data/live/stats.json | sum museums.0.works_total , museums.1.works_total , museums.2.works_total , museums.3.works_to | TALK, TALK-7min, TALK-6-30, TALK-5min, DEVPOST, FORM, QA, VIDEO-v2, VIDEO-v3, cards.src.html |
