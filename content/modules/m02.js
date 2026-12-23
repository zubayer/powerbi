import { T, O, Y, choice, multi, num, pct, match, order, pq, text, S, pick, learn, raw } from '../kit.js';
const SRC = 'Csv.Document( File.Contents("C:\\data\\production_dirty.csv"), [Delimiter = ",", Encoding = 65001] )';
const prof = raw('Import', 'RunID,Date,Units,Operator', `R1,2025-03-03,850,Ana
R2,2025-03-03,690,Ben
R3,2025-03-04,n/a,Ana
R4,2025-03-04,310,
R5,2025-03-05,300,Ana
R6,2025-03-05,720,Cam`);
const num1 = c => S('type', { column: c, type: 'whole' });

const own1 = n => { const d = pick(n, [
  { t: raw('Checks', 'CheckID,Line,Temp', `C1,L1,182
C2,L2,190
C3,L1,error
C4,L3,
C5,L2,188
C6,L1,182`), dis: 3, uni: 1, col: 'Temp', e: 1, em: 1, rows: 6, dk: 'Line' },
  { t: raw('Checks', 'CheckID,Machine,Weight', `C1,M1,50
C2,M2,52
C3,M2,-
C4,M3,49
C5,M1,
C6,M2,n/a
C7,M1,50
C8,M4,51`), dis: 4, uni: 2, col: 'Weight', e: 2, em: 1, rows: 8, dk: 'Machine' },
  { t: raw('Checks', 'CheckID,Cell,Torque', `C1,X1,12
C2,X2,14
C3,X3,
C4,X1,bad
C5,X1,12`), dis: 3, uni: 2, col: 'Torque', e: 1, em: 1, rows: 5, dk: 'Cell' }]);
  return { intro: `A new inspection file arrived. Profile it before you use «${d.col}».`, tables: [d.t], parts: [
    num(`After you set «${d.col}» to whole number, how many cells become **errors**?`, d.e, { explain: 'Only text that is not a number fails to convert. An empty cell does not fail.', traps: [[d.e + d.em, 'An empty cell converts to null. It is not an error.']] }),
    pct(`What share of «${d.col}» is **valid** after the change?`, (d.rows - d.e - d.em) / d.rows * 100, { tol: 0.6, explain: `${d.rows - d.e - d.em} of ${d.rows} cells hold a usable number.` }),
    num(`How many **distinct** values does «${d.dk}» have?`, d.dis, { traps: [[d.uni, 'That is the number of unique values, which appear exactly once. Distinct counts every different value.']], explain: 'Each different value counts once.' }),
    num(`How many **unique** values does «${d.dk}» have?`, d.uni, { traps: [[d.dis, 'That is the distinct count. Unique values appear exactly once in the column.']], explain: 'Unique means it appears exactly one time.' }),
    pq('Set the number column to **whole number** and change nothing else.', d.t, [num1(d.col)], { ops: ['type', 'removeErrors', 'filter'] })],
    hints: ['Text such as "n/a" cannot become a number. Empty can: it becomes null.', 'Distinct = how many different values. Unique = how many appear once.', 'Add one step: Change type.'] }; };
const l1 = { id: 'm02-l1', title: 'Data profiling and types', minutes: 25, objective: 'Read a column profile and set correct data types before you trust a number.',
  question: 'Can you trust the units column in this export?',
  scene: 'The line system exported six runs. The supervisor wants the total units by lunch. One cell looks odd, and you have not seen this file before.',
  prereqs: ['m01-l3'], terms: ['Data profiling', 'Data type', 'Distinct', 'Null', 'Power Query', 'M'], pl300: 'Prepare the data: evaluate data, including statistics and column properties',
  sources: [learn('Using the data profiling tools', 'power-query/data-profiling-tools'), learn('Data types in Power Query', 'power-query/data-types'), learn('Dealing with errors', 'power-query/dealing-with-errors')],
  tables: [prof],
  predict: { q: 'If you set Units to whole number, what happens to the cell with «n/a»?', options: [O('It becomes 0', 'Power Query never invents a zero. That would hide the problem.'), O('It becomes an error', 'Right. The text "n/a" cannot be read as a number, so the cell shows Error and tells you why.', true), O('It becomes null', 'An empty cell becomes null. Text that is not a number becomes an error.')] },
  explain: {
    what: '[[Data profiling|Profiling]] shows the health of each column: how much is **valid**, **error** or **empty**, how many values are [[distinct]], and what the smallest and largest are. A [[data type]] tells Power BI what a value is: text, whole number, decimal or date.',
    why: 'The wrong type breaks sums and sorting. As text, "1000" sorts before "850". A wrong date type can swap day and month without any warning.',
    how: 'Set the type of each column, then read the quality bars. Valid + error + empty = 100%. **Distinct** counts different values. **Unique** counts values that appear exactly once. For a key column, distinct, unique and row count must be equal.',
    when: 'Do it directly after every new import, and again when the source system changes. Do it before you merge, because a key stored as text will not match a key stored as a number.',
    where: 'Power Query Editor, **View** tab: tick **Column quality**, **Column distribution** and **Column profile**. The type icon sits at the left of each column header.' },
  visual: { type: 'compare', sides: [{ t: 'Valid', good: true, items: ['850, 690, 310', 'Can be summed'] }, { t: 'Error', good: false, items: ['«n/a» in a number column', 'Stops at load or loads as blank', 'Needs a decision'] }, { t: 'Empty (null)', items: ['Nobody recorded a value', 'Not the same as zero', 'Ignored by SUM'] }], cap: 'Three states, three different decisions.' },
  demo: { lead: 'Add a **Change type** step for «Units». Watch the quality bar under the header turn partly red. Then select «Source» in the step list to compare before and after.', type: 'pq', cfg: { source: prof, ops: ['type', 'trim', 'removeErrors', 'replaceErrors'], sourceExpr: SRC, title: 'Profile a column' } },
  worked: { intro: 'Decide whether the lunch total is safe.', steps: [
    ['Set the types', '«RunID» text, «Date» date, «Units» whole number, «Operator» text. In M, the step for Units is:\n~~~m\nTable.TransformColumnTypes( Source, {{"Units", Int64.Type}} )\n~~~\nThe inner braces pair a column name with a type.'],
    ['Read Units', '5 valid, 1 error, 0 empty. That is 83% valid.'],
    ['Read RunID', '6 distinct, 6 unique, 6 rows. It can serve as a key.'],
    ['Read Operator', '1 empty out of 6. Three distinct names, of which Ben and Cam are unique. The empty cell matters only if you analyse by operator.'],
    ['Report honestly', 'The five valid runs add up to 850 + 690 + 310 + 300 + 720 = 2,870. Run R3 is missing from this total.']],
    result: '2,870 units from five of six runs. R3 has no usable value, so ask the line before noon.' },
  guided: { tables: [prof], parts: [
    pq('Set «Units» to **whole number** and «Date» to **date**.', prof, [num1('Units'), S('type', { column: 'Date', type: 'date' })], { ops: ['type', 'trim', 'removeErrors'] }),
    num('How many valid values does Units have now?', 5, { traps: [[6, 'R3 holds the text n/a, which is an error now.']], explain: 'Six rows minus one error.' }),
    num('How many **unique** operators are there? Leave the empty cell out.', 2, { traps: [[3, 'Three is the distinct count. Ana appears three times, so Ana is not unique.']], explain: 'Ben and Cam appear once each.' }),
    choice('Your file has 80,000 rows. The profile says 100% valid. What must you check?', Y('Whether the profile covers only the first 1,000 rows', 'That is the default. Select the text at the bottom left and switch to the entire data set.'), O('Whether the file is in English', 'This does not affect the profile.'), O('Nothing. 100% is 100%', 'It is 100% of the rows it looked at, which may be only 1,000.'))],
    hints: ['Use two steps of Change type.', 'Unique means exactly one appearance.', 'Look at the status bar of the editor.'] },
  own: own1,
  desktop: { goal: 'Profile the dirty production file.', files: ['datasets/dirty/production_dirty.csv'], steps: [
    ['Select **Home > Get data > Text/CSV**, open «production_dirty.csv» and select **Transform data**.', '44 rows and 6 columns.'],
    ['Open the **View** tab. Tick **Column quality**, **Column distribution** and **Column profile**.', 'small bars and percentages under each header.'],
    ['Look at the bottom left. Select **Column profiling based on top 1000 rows** and choose **entire data set**.', 'the new text in the status bar.'],
    ['Set Units to **Whole Number**. If asked, choose **Add new step**.', 'two cells with Error.'],
    ['Select the Units header and read the statistics at the bottom.', 'Count 44 and Error 2.'],
    ['Select one Error cell (beside the word, not on it).', 'the message that n/a could not be converted to Number.']],
    m: 'Table.TransformColumnTypes( Source, {{"Date", type date}, {"Units", Int64.Type}, {"Defects", Int64.Type}} )',
    verify: 'Units: 2 errors (runs D006 and D018) and 2 empty rows at the end. Do not remove anything yet. The next lesson does that.', note: 'Power Query may add a "Changed Type" step by itself. Check it, do not assume it is right.',
    alt: 'The Explore lab shows the same quality bar, distinct and unique counts.' },
  mistake: { see: 'dates such as 03/04/2025 turn into 4 March for some rows and errors for others.', cause: 'the file uses day/month and your PC reads month/day.', fix: 'choose **Using Locale** in the type menu and pick the region of the **file**, not of your PC.' },
  interpret: 'A profile is a risk report. 83% valid can be fine for a rough daily view and unacceptable for a bonus calculation. Say how many rows are missing whenever you share the total: "2,870 units, one run not recorded".',
  interview: { q: 'How do you check data quality in Power BI before modelling?', a: 'I open Power Query and turn on column quality, distribution and profile, and I switch the scope from the first 1,000 rows to the full data set. I set types on purpose, check that key columns are unique and not null, and list each error and blank with a decision. Then I compare row counts and one total with the source.' },
  review: [choice('A column has values A, A, B, C. Distinct and unique counts are:', Y('3 distinct, 2 unique', 'A, B and C are different. Only B and C appear once.'), O('3 distinct, 3 unique', 'A appears twice, so it is not unique.'), O('4 distinct, 2 unique', 'A is one value, even if it repeats.')), choice('What does an empty cell become when you set the column to whole number?', Y('null', 'Empty converts to null without an error.'), O('0', 'No value is invented.'), O('Error', 'Only text that is not a number gives an error.')), choice('What is the default scope of column profiling?', Y('The first 1,000 rows', 'Change it in the status bar.'), O('The whole file', 'You must switch to that.'), O('The visible screen', 'It is a fixed number of rows.'))] };

const small = raw('Production', 'RunID,Line,Units,Defects', `D1,L1,850,23
D2, l1,720,13
D3,L2,n/a,10
D4,L2 ,300,4
D4,L2 ,300,4
D5,L1,750,
,,,`);
const cleanSmall = [S('removeBlank'), S('distinct', { columns: ['RunID'] }), S('trim', { column: 'Line' }), S('upper', { column: 'Line' }), num1('Units'), num1('Defects'), S('removeErrors', { column: 'Units' })];
const own2 = n => { const d = pick(n, [{ s: raw('Output', 'RunID,Line,Units,Defects', `P1,L1,410,6
P2,l2 ,390,
P3,L2,unknown,8
P3,L2,unknown,8
P4, L1,505,9
P5,L2,620,12
,,,`), read: 7, kept: 4, dup: 'P3', nul: 'P2', d: 27, avg: 9 }, { s: raw('Output', 'RunID,Line,Units,Defects', `Q1, L3,700,14
Q2,L3,640,
Q2,L3,640,
Q3,l4,-,5
Q4,L4,580,10
Q5,L4 ,610,6
Q6,L3,450,10
,,,
,,,`), read: 9, kept: 5, dup: 'Q2', nul: 'Q2', d: 40, avg: 10 }, { s: raw('Output', 'RunID,Line,Units,Defects', `K1,L1,300,3
K1,L1,300,3
K2,L2,n/a,7
K3,l2,420,
K4,L1 ,510,9
,,,`), read: 6, kept: 3, dup: 'K1', nul: 'K3', d: 12, avg: 6 }]);
  return { intro: 'Clean this export so it has one correct row per run. Rules from the quality manager: unknown output is rejected, a missing defect count stays empty, line codes are uppercase with no spaces.', parts: [
    pq('Build the steps. «Units» and «Defects» must end as whole numbers.', d.s, cleanSmall, { ops: ['removeBlank', 'distinct', 'trim', 'upper', 'type', 'removeErrors', 'replaceErrors', 'replace', 'filter', 'fillDown'] }),
    num('How many rows are left?', d.kept, { explain: `${d.read} rows read, ${d.kept} kept.` }),
    num('What is the average of «Defects» over the runs where it **was recorded**?', d.avg, { explain: 'AVERAGE skips blanks, so only recorded runs count.', traps: [[+(d.d / d.kept).toFixed(2), 'You counted the unrecorded run as zero defects. Nobody said it was zero.']], tol: 0.05 }),
    choice(`Run ${d.nul} has no defect count. What do you do with it?`, Y('Keep it as null and report that one count is missing', 'The units are still valid, and the gap stays visible.'), O('Set it to 0', 'That claims a perfect run and lowers the defect rate.'), O('Fill it with the value above', 'A neighbour\'s count belongs to another run.'))],
    hints: ['Remove the empty row first, then duplicates on RunID.', 'Trim before UPPERCASE or after, both work. You need both.', 'Remove errors after the type change, because the error appears only then.'] }; };
const l2 = { id: 'm02-l2', title: 'Nulls, errors and duplicate keys', minutes: 30, objective: 'Choose the right repair for empty rows, nulls, errors and duplicates, and account for every row.',
  question: 'How many runs did we really make?',
  scene: 'The export shows 7 rows. The operators say there were 6 runs. One count is missing, one output is unreadable, and one run appears twice. Every repair changes the total, so each one needs a reason.',
  prereqs: ['m02-l1'], terms: ['Null', 'Primary key', 'Distinct', 'Reconciliation'], pl300: 'Prepare the data: resolve inconsistencies, unexpected or null values, and data quality issues',
  sources: [learn('Dealing with errors in Power Query', 'power-query/dealing-with-errors'), learn('Keep or remove duplicate rows', 'power-query/working-with-duplicates'), learn('Table.Distinct', 'powerquery-m/table-distinct')],
  tables: [small],
  predict: { q: 'How many rows should remain after cleaning?', options: [O('6', 'One is empty and one is a duplicate. That leaves 5. Then one run has no readable output.'), O('5', 'Close. After removing the empty row and the duplicate you have 5. Run D3 has no usable units, so under this rule it goes too.'), O('4', 'Right: 7 read − 1 empty − 1 duplicate − 1 rejected = 4.', true)] },
  explain: {
    what: 'A **[[null]]** is a missing value. An **error** is a value that could not be converted. A **duplicate key** is the same record twice. An **empty row** is usually leftover formatting from a spreadsheet.',
    why: 'Each fault pushes the total in a different direction. A duplicate **raises** units. A null turned into zero **lowers** the defect rate. A deleted error row **hides** a run. If you do not write the decision down, nobody can check your number.',
    how: 'Work in this order: remove blank rows, remove duplicates on the key, clean text, set types, then handle errors. Keep a row audit: rows read − removed (by reason) = rows kept.',
    when: 'Remove duplicates only if the **key** repeats. Two runs with the same units on the same line are not duplicates. Replace null with zero only when the source says that empty means none.',
    where: '**Home > Remove Rows** holds Remove Blank Rows, Remove Duplicates and Remove Errors. **Transform > Replace Values** also holds Replace Errors.' },
  visual: { type: 'waterfall', steps: [{ t: 'Rows read', v: 7 }, { t: 'Empty row', v: 1, from: 6, loss: true, l: '−1' }, { t: 'Duplicate D4', v: 1, from: 5, loss: true, l: '−1' }, { t: 'Rejected D3', v: 1, from: 4, loss: true, l: '−1' }, { t: 'Rows kept', v: 4 }], cap: 'A row audit explains the difference between what arrived and what you report.' },
  demo: { lead: 'Add the steps one at a time and read the row audit after each. Try **Remove duplicates** with «Line» as the key to see how a wrong key deletes good runs. Undo brings them back.', type: 'pq', cfg: { source: small, ops: ['removeBlank', 'distinct', 'trim', 'upper', 'type', 'removeErrors', 'replaceErrors', 'replace', 'fillDown'], sourceExpr: SRC } },
  worked: { intro: 'Repair the seven rows with a reason for each step.', steps: [
    ['Remove the blank row', '7 → 6. An all-empty row holds no record.'],
    ['Remove duplicates on RunID', '~~~m\nTable.Distinct( Source, {"RunID"} )\n~~~\n6 → 5. The list in braces names the key. Without it, Power Query compares **all** columns.'],
    ['Trim and uppercase Line', '" l1" becomes "L1". Without this, a chart shows L1, l1 and L2 as separate lines.'],
    ['Set types', 'Units: D3 becomes an error. Defects: D5 becomes null.'],
    ['Handle D3 and D5 differently', 'D3 has no output, so it cannot take part in any rate: remove the error row and log it. D5 has valid units, so keep it with a null. 5 → 4 rows.']],
    result: '4 runs and 2,620 units. One run rejected (D3), one defect count missing (D5).' },
  guided: { tables: [], parts: [
    pq('Repair the table yourself. Follow the rules from the worked example.', small, cleanSmall, { ops: ['removeBlank', 'distinct', 'trim', 'upper', 'type', 'removeErrors', 'replaceErrors', 'replace'] }),
    match('Pick the effect of each wrong repair.', ['Total units too high', 'Defect rate too low', 'Valid runs lost'], [['Leaving the duplicate D4 in', 'Total units too high', 'Its 300 units count twice.'], ['Replacing the missing defects of D5 with 0', 'Defect rate too low', 'You add 750 units with "no defects", although nobody recorded them.'], ['Removing duplicates on Line', 'Valid runs lost', 'Only one run per line would survive.']]),
    pct('With the clean rows, compute the defect rate **only for runs with a recorded count** (D1, D2, D4).', 40 / 1870 * 100, { tol: 0.06, traps: [[40 / 2620 * 100, 'You included the 750 units of D5 in the denominator, but its defects are unknown.']], explain: '(23 + 13 + 4) ÷ (850 + 720 + 300) = 40 ÷ 1,870 = 2.14%.' })],
    hints: ['Seven steps solve it: blank rows, duplicates, trim, upper, two types, remove errors.', 'Ask for each mistake: does it add, remove or falsely complete a record?', 'If the numerator is unknown for a run, leave its units out of the denominator too.'] },
  own: own2,
  desktop: { goal: 'Clean the 44-row file and prove the row count.', files: ['datasets/dirty/production_dirty.csv', 'datasets/dirty/production_clean_expected.csv'], steps: [
    ['Continue in the query from the last lesson, or import «production_dirty.csv» again. Delete the automatic Changed Type step.', '44 rows.'],
    ['**Home > Remove Rows > Remove Blank Rows**.', '42 rows.'],
    ['Select the RunID header. **Home > Remove Rows > Remove Duplicates**.', '40 rows.'],
    ['Select Line. **Transform > Format > Trim**, then **Transform > Format > UPPERCASE**.', 'only L1 and L2 in the filter list of Line.'],
    ['Set Date to Date, Units and Defects to Whole Number.', '2 errors in Units and 3 nulls in Defects.'],
    ['Select Units. **Home > Remove Rows > Remove Errors**.', '38 rows.'],
    ['Rename the query «Production» and select **Close & Apply**.', 'the table loads with no error message.']],
    m: 'let\n    Source = Csv.Document( File.Contents("C:\\data\\production_dirty.csv"), [Delimiter = ",", Encoding = 65001] ),\n    Promoted = Table.PromoteHeaders( Source ),\n    NoBlank = Table.SelectRows( Promoted, each not List.IsEmpty( List.RemoveMatchingItems( Record.FieldValues(_), {"", null} ) ) ),\n    Unique = Table.Distinct( NoBlank, {"RunID"} ),\n    Line = Table.TransformColumns( Unique, {{"Line", each Text.Upper( Text.Trim(_) ), type text}} ),\n    Typed = Table.TransformColumnTypes( Line, {{"Date", type date}, {"Units", Int64.Type}, {"Defects", Int64.Type}} ),\n    Clean = Table.RemoveRowsWithErrors( Typed, {"Units"} )\nin\n    Clean',
    verify: '38 rows, matching «production_clean_expected.csv». Audit: 44 read − 2 empty − 2 duplicates − 2 rejected = 38.', alt: 'The module checkpoint uses the full 44-row file in the browser.' },
  mistake: { see: 'the total drops far more than expected after Remove Duplicates.', cause: 'the wrong column was selected, for example Line or Units, so different runs were treated as copies.', fix: 'delete the step, select only the key column, and repeat. Compare row counts before and after.' },
  interpret: 'The audit line belongs in the report notes: "44 rows received, 38 used, 2 runs without output rejected". A manager can accept a gap. A manager cannot forgive a gap they discover later.',
  interview: { q: 'You find missing values in a column. What do you do?', a: 'I first ask what empty means in the source. If it means "none", I replace it with zero and document that. If it means "not recorded", I keep the null, so averages and rates do not treat it as zero. If the value is essential, such as units for a rate, I exclude the row and list it as rejected. In each case I report how many rows were affected.' },
  review: [choice('What is the safest column to remove duplicates on?', Y('The primary key', 'The key defines what "the same record" means.'), O('The date', 'Many runs share a date.'), O('Units', 'Two runs can have equal output.')), choice('A scrap count is empty because nobody recorded it. Replace it with 0?', Y('No, keep null', 'Zero would claim a perfect run.'), O('Yes, SUM needs a number', 'SUM ignores blanks without trouble.')), num('100 rows read, 4 empty, 6 duplicates, 3 rejected. How many are kept?', 87, { explain: '100 − 4 − 6 − 3 = 87.' })] };

const march = raw('Production', 'RunID,Line,Units', `A1,L1,500
A2,L2,610
A3,L1,480`), april = raw('Production', 'RunID,Line,Units', `B1,L2,590
B2,l1 ,520
B3,L1,n/a
B4,L2,605`), broken = raw('Production', 'RunID,Line,Qty', `B1,L2,590
B2,L1,520`);
const own3 = n => pick(n, [
  { intro: 'Your refresh recipe has these steps: Source, Changed Type (Units to whole number), Removed Errors (Units), Grouped Rows (sum of Units by Line).', parts: [
    order('Restore the order of the recipe.', ['Source', 'Promoted Headers', 'Changed Type', 'Removed Errors', 'Grouped Rows'], 'A step can only use what the earlier steps produced.'),
    choice('Next month the supplier renames «Units» to «Qty». What happens at refresh?', Y('The refresh stops at Changed Type, because the column is not found', 'The step looks for a column by name. The report keeps showing the last good data.'), O('Power Query guesses that Qty is Units', 'It never guesses names.'), O('The new column is added and Units shows zeros', 'The step fails before that.')),
    pq('The new file arrived. Repair the recipe so the output has a whole-number column named «Units».', raw('Production', 'RunID,Line,Qty', `C1,L1,450
C2,L2,470`), [S('rename', { column: 'Qty', newName: 'Units' }), num1('Units')], { ops: ['rename', 'type', 'remove', 'filter'] }),
    choice('Where do you put the repair step?', Y('Before Changed Type', 'The later steps then find the name they expect.'), O('At the end', 'The recipe fails before it gets there.'))], hints: ['Headers first, types second.', 'Steps refer to columns by name.', 'Rename, then set the type.'] },
  { intro: 'A colleague built a query that worked in March and fails in May.', parts: [
    choice('The error says: "The column \'ScrapQty\' of the table wasn\'t found." What is the first thing to check?', Y('The headers in the new source file', 'A renamed or missing column causes exactly this message.'), O('The colour of the chart', 'Visuals run after the data loads.'), O('The number of rows', 'The row count does not cause this message.')),
    pq('Repair the May file: the output needs whole-number columns «Units» and «Scrap», and no other new column.', raw('May', 'RunID,Units,Scrap Qty,Comment', `M1,700,12,ok
M2,640,9,late`), [S('rename', { column: 'Scrap Qty', newName: 'Scrap' }), num1('Units'), num1('Scrap'), S('remove', { columns: ['Comment'] })], { ops: ['rename', 'type', 'remove', 'filter'] }),
    order('Order the checks after a failed refresh.', ['Read the error message and the step name', 'Open the step before the failing one', 'Compare the new headers with the old ones', 'Repair the recipe', 'Refresh and compare the row count'], 'Look before you change anything.'),
    choice('Why should you rename steps, for example "Removed Duplicates" to "One row per RunID"?', Y('The next person can see the reason, not only the action', 'The step name is your cheapest documentation.'), O('It makes the refresh faster', 'Names do not change speed.'))], hints: ['The message names a column. Where do column names come from?', 'Rename, set two types, remove one column.', 'Diagnose first, then repair, then verify.'] },
  { intro: 'The plant adds a new file every night with the same name. Your report must keep up without manual work.', parts: [
    multi('Which actions repeat by themselves at every refresh?', Y('Trimming spaces in Line', 'It is a recorded step.'), Y('Removing duplicates on RunID', 'Recorded, so it repeats.'), O('A value you corrected by hand in the CSV', 'The next export overwrites your correction.'), O('Your check that the total is plausible', 'Only you can do that, or a control measure you build.')),
    pq('Prepare a recipe for this file: clean «Line» and set «Units» to whole number. Keep all rows.', raw('Night', 'RunID,Line,Units', `N1,l3 ,410
N2,L3,395
N3, L4,520`), [S('trim', { column: 'Line' }), S('upper', { column: 'Line' }), num1('Units')], { ops: ['trim', 'upper', 'type', 'removeErrors', 'replace'] }),
    choice('Select a step in the middle of the list and add a new step. Where does it go?', Y('Directly after the selected step', 'Power Query asks for confirmation, because later steps may be affected.'), O('Always at the end', 'Only if the last step is selected.')),
    choice('A reader says the numbers are from yesterday. The recipe is fine. What is missing?', Y('A refresh', 'Steps run only at refresh.'), O('A new measure', 'Measures read loaded data.'))], hints: ['Recorded steps repeat. Hand edits do not.', 'Trim, uppercase, type.', 'Nothing runs until a refresh starts.'] }]);
const l3 = { id: 'm02-l3', title: 'Applied steps and refresh', minutes: 25, objective: 'Build a cleaning recipe that survives next month\'s file, and repair it when the source changes.',
  question: 'Why did the report break when April arrived?',
  scene: 'March worked. In April the same export came with a space in one line code and an unreadable value. In May someone renamed a column. The cleaning steps are your recipe, and refresh cooks it again each time.',
  prereqs: ['m02-l1', 'm02-l2'], terms: ['Applied steps', 'Refresh', 'Schema', 'M'], pl300: 'Prepare the data: transform and load data; resolve data import errors',
  sources: [learn('Using the Applied Steps list', 'power-query/applied-steps'), learn('Data refresh in Power BI', 'power-bi/connect-data/refresh-data'), learn('Best practices when working with Power Query', 'power-query/best-practices')],
  tables: [march, april],
  predict: { q: 'You cleaned March by typing "L1" over a wrong value in the CSV. Will April be clean too?', options: [O('Yes', 'Your correction lives only in the March file. April comes from the system again.'), O('No', 'Right. Only steps recorded in Power Query repeat. A manual correction is lost with the next export.', true)] },
  explain: {
    what: '[[Applied steps]] are the recorded recipe of a query. Each step takes the table from the step before and returns a new table. A [[refresh]] reads the source again and runs all steps in order.',
    why: 'You clean once, and it works every month. The price is that steps depend on names. If the [[schema]] changes, for example a column gets a new name, the recipe stops.',
    how: 'Every step is one line of [[M]]. It names its input:\n~~~m\nlet\n    Source = Csv.Document( File.Contents("C:\\data\\march.csv") ),\n    Trimmed = Table.TransformColumns( Source, {{"Line", Text.Trim}} )\nin\n    Trimmed\n~~~\n«let» lists the steps. «in» says which one is the result. The source file is never changed.',
    when: 'Write defensive steps for faults you expect again: trim, uppercase, remove duplicates. Do not write steps for a single odd value. Fix that at the source, or it stays forever as a mystery in your recipe.',
    where: 'The **Applied Steps** list is on the right in the Power Query Editor. **Home > Refresh** in Desktop runs it. In the service, a schedule can run it.' },
  visual: { type: 'flow', nodes: [{ t: 'Source', s: 'reads the file again' }, { t: 'Trimmed Text', s: '" L1" to "L1"' }, { t: 'Changed Type', s: 'fails if Units is missing', hl: true }, { t: 'Removed Errors', s: 'needs the type step' }, { t: 'Model', s: 'replaces old rows' }], cap: 'If one step fails, all later steps wait and the old data stays in the report.' },
  demo: { lead: 'This recipe was built for March. Press the button to refresh with April. Read the row audit. Which repair is missing for the line codes?', type: 'pq', cfg: { source: march, start: [num1('Units'), S('removeErrors', { column: 'Units' })], refresh: { label: 'Refresh with the April file', table: april }, ops: ['trim', 'upper', 'type', 'removeErrors', 'rename'] } },
  demo2: { lead: 'Now refresh with a file where «Units» was renamed to «Qty». See where the recipe stops.', type: 'pq', cfg: { source: march, start: [num1('Units'), S('removeErrors', { column: 'Units' })], refresh: { label: 'Refresh with the renamed file', table: broken }, ops: ['rename', 'type', 'removeErrors'], title: 'A broken recipe' } },
  worked: { intro: 'Repair the recipe so that both March and April load correctly.', steps: [
    ['Find the symptom', 'After the April refresh, the line chart shows three lines: L1, L2 and "l1 ". The code was typed by hand.'],
    ['Insert the repair early', 'Select «Source» in the step list and add **Trim** and **UPPERCASE** on Line. Power Query asks if you want to insert a step. Confirm.'],
    ['Check that March still works', 'Trim changes nothing on clean values. A good defensive step is harmless when there is nothing to fix.'],
    ['Handle the unreadable value', 'B3 has "n/a". The type step marks it as an error and Removed Errors drops it: 4 rows read, 3 kept.'],
    ['Handle the renamed column', 'For «Qty», add a **Rename** step before Changed Type. Better: ask the supplier to keep the name stable.']],
    result: 'April loads 3 valid runs with L1 and L2 only: 590 + 520 + 605 = 1,715 units.' },
  guided: { parts: [
    pq('Build the April recipe: clean the line codes, set «Units» to whole number and drop unreadable rows.', april, [S('trim', { column: 'Line' }), S('upper', { column: 'Line' }), num1('Units'), S('removeErrors', { column: 'Units' })], { ops: ['trim', 'upper', 'type', 'removeErrors', 'replace', 'rename'] }),
    choice('Why must Removed Errors come after Changed Type?', Y('The error does not exist before the type change', 'As text, "n/a" is perfectly valid.'), O('The order is alphabetical', 'Steps run in the order you see.'), O('It does not matter', 'Before the type step, there is nothing to remove, so the row stays and fails later.')),
    choice('A step fails during a scheduled refresh. What do readers see?', Y('The data from the last successful refresh', 'The old data stays, so check the refresh date as well as the chart.'), O('An empty report', 'The old data is kept.'), O('Half of the new rows', 'A refresh of the table succeeds or fails as a whole.'))],
    hints: ['Text cleaning first, type second, errors last.', 'When is "n/a" a problem?', 'A failed refresh does not delete the old data.'] },
  own: own3,
  desktop: { goal: 'Prove that your recipe repeats, then break it on purpose.', files: ['datasets/dirty/production_dirty.csv'], steps: [
    ['Open the query from the last lesson. In **Applied Steps**, right-click a step, choose **Rename** and write the reason, for example «One row per RunID».', 'your new name in the list.'],
    ['Select **View > Advanced Editor** and read the code. Do not change it.', 'one line for each step between let and in.'],
    ['Close & Apply. Open the CSV in Notepad, add the line «D041,2025-03-10,L1,A,500,5» after D040 and save.', 'the file has one more run.'],
    ['In Desktop select **Home > Refresh**.', '39 rows in Table view.'],
    ['In the CSV header, change «Units» to «Qty», save, and refresh again.', 'an error that names the missing column Units.'],
    ['Change the header back and refresh.', 'no error, 39 rows.']],
    verify: '39 rows after the added line. The error message must name the column, and the report must recover after you restore the header.', note: 'Work on a copy of the file, so the original stays clean.', alt: 'Both Explore labs simulate the refresh with a changed file.' },
  mistake: { see: 'the refresh fails with "The column \'Units\' of the table wasn\'t found".', cause: 'the source renamed or removed a column that a step uses.', fix: 'open the first failing step, compare its column names with the new header, then add a rename step before it or have the source corrected.' },
  interpret: 'Automation moves the risk. You no longer make typing mistakes, but a silent change in the source can stop the numbers. Show the last refresh date on the report, and agree with the data owner that column names are part of the contract.',
  interview: { q: 'A scheduled refresh failed overnight. How do you react?', a: 'I read the refresh history for the error and the table it names. Then I open the query in Desktop, go to the first failing step and compare it with the current source. Usual causes are a renamed column, expired credentials or an offline gateway. I repair it, refresh, compare row counts and totals, and tell the readers which date the report showed in the meantime.' },
  review: [choice('What does a refresh do?', Y('Reads the source and runs every applied step again', 'Then the model is reloaded.'), O('Only redraws the visuals', 'That is a visual refresh. A data refresh reads the source.'), O('Uploads the .pbix file', 'That is publishing.')), choice('Which repair repeats automatically next month?', Y('A Trim step in Power Query', 'Recorded steps repeat.'), O('A manual correction in the CSV', 'The next file does not contain it.')), choice('A column was renamed in the source. Where do you add the Rename step?', Y('Before the first step that uses the old name', 'Later steps then work unchanged.'), O('After the last step', 'The query fails earlier.'))] };

const DIRTY = raw('Production', 'RunID,Date,Line,Shift,Units,Defects', `D001,2025-03-03,L1,A,850,23
D002,2025-03-03,L2,B,690,22
D003,2025-03-03, L1,C,720,13
D004,2025-03-03,L2,A,310,8
D005,2025-03-03,L1,B,300,4
D006,2025-03-03,L2,C,n/a,10
D007,2025-03-04,L1,A,300,4
D007,2025-03-04,L1,A,300,4
D008,2025-03-04,L2,B,670,14
D009,2025-03-04,l1,C,660,7
D010,2025-03-04,L2,A,620,2
D011,2025-03-04,L1,B,750,
D012,2025-03-04,L2,C,580,4
,,,,,`);
const cpv = n => { const src = { ...DIRTY, rows: pick(n, [DIRTY.rows, [...DIRTY.rows.slice(1, 6), DIRTY.rows[6], DIRTY.rows[6], ...DIRTY.rows.slice(9), DIRTY.rows.at(-1)], [...DIRTY.rows.slice(3)]]) }; const ids = new Set(), keep = src.rows.filter(r => r[0] && !ids.has(r[0]) && ids.add(r[0]) && r[4] !== 'n/a'); const empty = src.rows.filter(r => !r[0]).length, na = new Set(src.rows.filter(r => r[4] === 'n/a').map(r => r[0])).size, U = keep.reduce((a, r) => a + +r[4], 0), D = keep.reduce((a, r) => a + (+r[5] || 0), 0);
  return { intro: 'Rules: one row per run, clean line codes, whole-number «Units» and «Defects», «Date» as date, runs without output rejected, missing defect counts kept as null.', parts: [
    pq('Repair the file.', src, [S('removeBlank'), S('distinct', { columns: ['RunID'] }), S('trim', { column: 'Line' }), S('upper', { column: 'Line' }), S('type', { column: 'Date', type: 'date' }), num1('Units'), num1('Defects'), S('removeErrors', { column: 'Units' })], {}),
    num('Audit: how many rows were read?', src.rows.length, { explain: 'Count every row of the source, also the empty ones.' }), num('How many rows were removed as **duplicates**?', src.rows.length - empty - na - keep.length, { explain: 'Rows whose RunID already appeared.' }), num('How many rows are kept?', keep.length, { explain: `${src.rows.length} − ${empty} empty − ${src.rows.length - empty - na - keep.length} duplicates − ${na} rejected = ${keep.length}.` }), num('What is the total of Units after cleaning?', U, { explain: 'Sum of the kept rows.' }),
    text('Write the note that goes under the chart. State rows received, rows used, what was rejected and what is missing.', ['States rows received and rows used', 'Says why rows were rejected', 'Says that one defect count was not recorded, if that applies', 'Makes no claim about the cause'], `We received ${src.rows.length} rows and used ${keep.length}. Empty rows and repeated run numbers were removed. Runs without a readable output were rejected and listed for the line lead. Missing defect counts were kept as not recorded and are not treated as zero.`)],
    hints: ['Use the same order as in the lesson: blank rows, duplicates, text, types, errors.', 'The audit must add up: read = kept + empty + duplicates + rejected.', 'A note has facts and reasons, not guesses.'] }; };
export default { id: 'm02', title: 'Power Query', blurb: 'Check a file, repair it with recorded steps and keep it working at every refresh.', lessons: [l1, l2, l3], checkpoint: { id: 'm02-cp', title: 'Repair a dirty file with a row audit', minutes: 25, brief: 'The quality manager needs the March runs for an audit. The export has spaces, a repeated run, an empty row and an unreadable value. Deliver a clean table **and** the proof that no row vanished without a reason.', own: cpv, work: 'Auditors rarely ask "is it clean?" They ask "what did you remove, and who agreed?" Keep the row audit in a small table inside the report, and send the list of rejected runs to the person who can correct them at the source.' } };
