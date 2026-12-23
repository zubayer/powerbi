# Documented issues in production_dirty.csv

The file has 44 data rows. Every fault below is intentional.

| Fault | Rows | Repair used for the expected output |
|---|---|---|
| Line has spaces or lower case | D003 (" L1"), D009 ("l1"), D014 ("L2 ") | Trim, then uppercase |
| Units contains the text n/a | D006, D018 | Remove: output unknown, cannot be estimated. Logged as rejected |
| Defects is empty | D011, D022, D030 | Keep the row and keep null. Null means not recorded, not zero |
| Exact duplicate rows | D007, D025 appear twice | Remove duplicates on RunID |
| Fully empty rows | 2 rows at the end | Remove blank rows |

Row audit: 44 read - 2 empty - 2 duplicates - 2 rejected = 38 kept.

The monthly extracts have schema drift: February renames Line to LineID, March reorders
columns, adds Operator and repeats January run J3. Combined: 8 rows read, 1 duplicate, 7 kept.
