import { T, O, Y, choice, multi, num, pct, match, order, pq, text, S, pick, learn, tt, sum } from '../kit.js';
const runs = tt('Runs', 'RunID,ProductID,Units:whole', [['R1', 'P1', 500], ['R2', 'P2', 300], ['R3', 'P1', 200], ['R4', 'P9', 150]]);
const prods = tt('Products', 'ProductID,ProductName,IdealMin:decimal', [['P1', 'Housing', 0.5], ['P2', 'Cover', 0.8], ['P3', 'Bracket', 0.4]]);
const prodsDup = tt('Products', 'ProductID,ProductName,IdealMin:decimal', [['P1', 'Housing', 0.5], ['P1', 'Housing v2', 0.6], ['P2', 'Cover', 0.8]]);
const own1 = n => { const d = pick(n, [
  { L: tt('Orders', 'OrderID,PartID,Qty:whole', [['O1', 'A', 40], ['O2', 'B', 25], ['O3', 'C', 30], ['O4', 'A', 10], ['O5', 'F', 15]]), R: tt('Parts', 'PartID,Supplier', [['A', 'Nord'], ['B', 'Süd'], ['C', 'Nord'], ['D', 'West']]), k: 'PartID', un: 1, unv: 'F', dupk: 'A', q: 'Qty', dupN: 7 },
  { L: tt('Stops', 'StopID,ReasonID,Minutes:whole', [['S1', 'R1', 35], ['S2', 'R2', 50], ['S3', 'R1', 20], ['S4', 'R7', 12], ['S5', 'R8', 18], ['S6', 'R3', 9]]), R: tt('Reasons', 'ReasonID,Reason', [['R1', 'Changeover'], ['R2', 'Failure'], ['R3', 'No material']]), k: 'ReasonID', un: 2, unv: 'R7 and R8', dupk: 'R1', q: 'Minutes', dupN: 8 },
  { L: tt('Tests', 'TestID,LineID,Failures:whole', [['T1', 'L1', 3], ['T2', 'L2', 5], ['T3', 'L2', 2], ['T4', 'L2', 4], ['T5', 'L6', 1]]), R: tt('Lines', 'LineID,Area', [['L1', 'Forming'], ['L2', 'Forming'], ['L3', 'Finishing']]), k: 'LineID', un: 1, unv: 'L6', dupk: 'L2', q: 'Failures', dupN: 8 }]);
  const N = d.L.rows.length; return { intro: `Add the details from «${d.R.name}» to every row of «${d.L.name}», without losing a row.`, tables: [d.L, d.R], parts: [
    pq('Build the merge.', d.L, [S('merge', { query: d.R.name, column: d.k, rightColumn: d.k, kind: 'leftouter' })], { queries: [d.R], ops: ['merge', 'append'] }),
    num(`How many rows of «${d.L.name}» have no match?`, d.un, { explain: `${d.unv} does not exist in ${d.R.name}.` }),
    num('How many rows would an **inner** join return?', N - d.un, { traps: [[N, 'That is the left outer result. An inner join drops rows without a match.']], explain: `${N} rows minus ${d.un} without a match.` }),
    num(`Suppose «${d.R.name}» lists ${d.dupk} **twice**. How many rows would the left outer join return then?`, d.dupN, { traps: [[N, 'Each match creates a row. Every row with this key appears twice.'], [N + 1, 'Not one extra in total. One extra for each row on the left that uses this key.']], explain: `Each of the ${d.dupN - N} rows with ${d.dupk} appears twice: ${N} + ${d.dupN - N} = ${d.dupN}.` }),
    choice('Which check catches this problem before you load?', Y('Compare the row count before and after the merge', 'A left outer join on a unique key never changes the row count.'), O('Look at the column headers', 'They look right in both cases.'), O('Sort by the key', 'It may help you see duplicates, but it is no proof.'))],
    hints: ['Left outer keeps all rows of the first table.', 'Look for keys on the left that are missing on the right.', 'Two matches on the right means two result rows.'] }; };
const l1 = { id: 'm03-l1', title: 'Merge and join behavior', minutes: 30, objective: 'Add columns from another table with the right join, and prove that no row was lost or doubled.',
  question: 'Why did total output rise after we added product names?',
  scene: 'You merged a product list into the run table to show names. Before the merge, the total was 1,150 units. After it, the report says 1,850. Nobody produced 700 extra units.',
  prereqs: ['m02-l2'], terms: ['Merge', 'Left outer join', 'Inner join', 'Primary key'], pl300: 'Prepare the data: merge and append queries; identify and create appropriate keys for joins',
  sources: [learn('Merge queries overview', 'power-query/merge-queries-overview'), learn('Left outer join', 'power-query/merge-queries-left-outer'), learn('Table.NestedJoin', 'powerquery-m/table-nestedjoin')],
  tables: [runs, prodsDup],
  predict: { q: 'P1 appears twice in Products. Run R1 uses P1. How many rows will R1 become after the merge?', options: [O('One', 'Each match creates its own row. Two matches give two rows.'), O('Two', 'Right. R1 appears once for "Housing" and once for "Housing v2", and its 500 units count twice.', true), O('None', 'Rows are dropped only if there is no match and the join is inner.')] },
  explain: {
    what: 'A [[merge]] adds columns from a second table by matching a key. The **join kind** decides what happens to rows without a partner. A [[left outer join]] keeps all rows of the first table. An [[inner join]] keeps only matches.',
    why: 'Two silent faults hide here. An inner join **drops** unmatched rows, so output falls. A repeated key on the second side **multiplies** rows, so output rises. Neither shows an error message.',
    how: 'Check that the key is unique in the second table. Count rows. Merge. Count again. For a left outer join on a unique key, the two counts must be equal. Then look for nulls in the new columns: those are the unmatched rows.',
    when: 'Merge when you need a value inside a row calculation, such as an ideal cycle time. If you only want to **filter or group** by product name, do not merge. Create a relationship instead (module 4).',
    where: '**Home > Merge Queries**. Choose the second table, click the key in both, pick the join kind. Then use the expand icon in the new column header to choose which columns to add.' },
  visual: { type: 'compare', sides: [{ t: 'Unique key in Products', good: true, items: ['4 runs in, 4 rows out', '1,150 units', 'P9 shows null as name'] }, { t: 'P1 listed twice', good: false, items: ['4 runs in, 6 rows out', '1,850 units', 'R1 and R3 count twice'] }, { t: 'Inner join', good: false, items: ['4 runs in, 3 rows out', '1,000 units', 'R4 has vanished'] }], cap: 'Same runs, same merge button, three totals.' },
  demo: { lead: 'Try every join kind and read the row audit. The product list here is clean.', type: 'join', cfg: { left: { name: 'Runs', columns: runs.columns, rows: runs.rows }, right: { name: 'Products', columns: prods.columns, rows: prods.rows }, lk: 'ProductID', rk: 'ProductID' } },
  demo2: { lead: 'Now the second table lists P1 twice. Compare the row audit.', type: 'join', cfg: { left: { name: 'Runs', columns: runs.columns, rows: runs.rows }, right: { name: 'Products', columns: prodsDup.columns, rows: prodsDup.rows }, lk: 'ProductID', rk: 'ProductID' } },
  worked: { intro: 'Find the 700 extra units.', steps: [
    ['Count rows', 'Runs has 4 rows. The merged table has 6. A left outer join never adds rows on a unique key, so the key repeats.'],
    ['Find the repeated key', 'Products has 3 rows and only 2 distinct ProductID values. P1 is there twice.'],
    ['Measure the damage', 'R1 (500) and R3 (200) use P1, so 700 units count twice: 1,150 + 700 = 1,850.'],
    ['Repair the list, not the runs', 'Ask which version of P1 is valid. Remove the old row from Products, or use a key that includes the version. Do **not** remove duplicates from the merged table. That could hide a real repeat.'],
    ['Read the M code', '~~~m\nMerged = Table.NestedJoin( Runs, {"ProductID"}, Products, {"ProductID"}, "Products", JoinKind.LeftOuter ),\nExpanded = Table.ExpandTableColumn( Merged, "Products", {"ProductName", "IdealMin"} )\n~~~\nThe first line matches. The result is a column with small tables inside. The second line takes out the columns you want.']],
    result: '4 rows, 1,150 units. R4 has a null name, because P9 is missing in the product list. Report it.' },
  guided: { tables: [runs, prods], parts: [
    pq('Add product details to all runs and keep R4.', runs, [S('merge', { query: 'Products', column: 'ProductID', rightColumn: 'ProductID', kind: 'leftouter' })], { queries: [prods], ops: ['merge', 'append', 'filter'] }),
    pq('Now build the control list: runs whose product is **missing** in Products. Keep only the original three columns.', runs, [S('merge', { query: 'Products', column: 'ProductID', rightColumn: 'ProductID', kind: 'leftanti' }), S('remove', { columns: ['Products.ProductID', 'ProductName', 'IdealMin'] })], { queries: [prods], ops: ['merge', 'remove', 'filter'] }),
    match('Choose the join for each task.', ['Left outer', 'Inner', 'Left anti'], [['Add a supplier name to every order, even if unknown', 'Left outer', 'All orders must stay.'], ['Find orders with an unknown part number', 'Left anti', 'It returns only rows without a match.'], ['List only runs of products that are in the new catalogue', 'Inner', 'Unmatched runs should disappear on purpose.']])],
    hints: ['"Keep all runs" means left outer.', '"Anti" means: only rows that found no partner.', 'After the anti join, remove the three empty columns.'] },
  own: own1,
  desktop: { goal: 'Merge the ideal cycle time into production runs and check the row count.', files: ['datasets/core/production.csv', 'datasets/core/products.csv'], steps: [
    ['Import both files with **Transform data**. Name the queries «Production» and «Product».', 'two queries on the left.'],
    ['Select «Production». Choose **Transform > Count Rows**, note the number, then delete that step.', '8,763.'],
    ['In «Product», check ProductID with Column distribution.', '6 distinct, 6 unique.'],
    ['Select «Production», then **Home > Merge Queries > Merge Queries as New**. Pick «Product» and click ProductID in both previews.', 'a message that the selection matches 8,763 of 8,763 rows.'],
    ['Keep **Left Outer** and select OK. Click the expand icon in the new column and tick only IdealCycleMin.', 'one new column with values such as 0.5.'],
    ['Count the rows again.', '8,763.']],
    m: 'let\n    Source = Table.NestedJoin( Production, {"ProductID"}, Product, {"ProductID"}, "Product", JoinKind.LeftOuter ),\n    Expanded = Table.ExpandTableColumn( Source, "Product", {"IdealCycleMin"} )\nin\n    Expanded',
    verify: 'the row count is 8,763 before and after, and IdealCycleMin has no nulls.', note: 'If the dialog asks about privacy levels, both files are local. Choose Organizational for both.', alt: 'The Explore labs run all six join kinds with a row audit.' },
  mistake: { see: 'the total grows after a merge.', cause: 'the key repeats in the second table, so each match copies the row.', fix: 'make the key unique in the second table first. Then compare row counts.' },
  interpret: 'A merge is a claim: "each run belongs to exactly one product". If the data breaks this claim, the total lies. The unmatched R4 is also a business finding. Someone produced a product that is not in the catalogue.',
  interview: { q: 'How do you make sure a merge did not change your totals?', a: 'I check that the key in the lookup table is unique and has no nulls. I count rows and sum one number before and after. With a left outer join on a unique key both must stay equal. Then I count nulls in the new columns to find unmatched keys, often with a left anti join, and send that list to the data owner.' },
  review: [num('10 orders, all with a customer ID. The customer table lists one customer twice, and 3 orders belong to that customer. How many rows after a left outer join?', 13, { explain: '3 orders appear twice: 10 + 3.', traps: [[11, 'One extra row for each of the 3 orders.']] }), choice('Which join shows only rows with **no** partner in the second table?', Y('Left anti', 'It is ideal for control lists.'), O('Inner', 'Inner shows only rows with a partner.'), O('Left outer', 'It shows both.')), choice('You only need to filter runs by product name. Best solution?', Y('A relationship to a Product table', 'No extra columns in the fact table are needed.'), O('A merge', 'It works, but copies text into every row.'))] };

const jan = tt('January', 'RunID,Line,Units:whole', [['J1', 'L1', 520], ['J2', 'L2', 610]]), feb = tt('February', 'RunID,LineID,Units:whole', [['F1', 'L1', 540], ['F2', 'L2', 590]]);
const own2 = n => { const d = pick(n, [
  { a: tt('North', 'BatchID,Oven,Kg:whole', [['N1', 'O1', 90], ['N2', 'O2', 75]]), b: tt('South', 'BatchID,Oven,Weight:whole', [['S1', 'O3', 80], ['S2', 'O3', 95], ['N2', 'O2', 75]]), from: 'Weight', to: 'Kg', id: 'BatchID', extra: null },
  { a: tt('ShiftA', 'RunID,Machine,Pieces:whole', [['A1', 'M1', 300], ['A2', 'M2', 260], ['A3', 'M1', 310]]), b: tt('ShiftB', 'RunID,Unit,Pieces:whole', [['B1', 'M1', 280], ['A3', 'M1', 310]]), from: 'Unit', to: 'Machine', id: 'RunID' },
  { a: tt('Week1', 'TestID,Cell,Fails:whole', [['T1', 'C1', 2], ['T2', 'C2', 5]]), b: tt('Week2', 'TestID,Cell,Failures:whole', [['T3', 'C1', 4], ['T2', 'C2', 5], ['T4', 'C2', 1]]), from: 'Failures', to: 'Fails', id: 'TestID' }]);
  const merged = { ...d.a, rows: [...d.a.rows, ...d.b.rows.filter(r => !d.a.rows.some(x => x[0] === r[0]))] }, S1 = sum(merged.rows, 2), S0 = sum(d.a.rows, 2) + sum(d.b.rows, 2);
  return { intro: `Two exports describe the same kind of rows. One column has different names, and one row was sent twice.`, tables: [d.a, d.b], parts: [
    pq(`Repair the names in «${d.b.name}» first, so that it matches «${d.a.name}».`, d.b, [S('rename', { column: d.from, newName: d.to })], { ops: ['rename', 'remove', 'type'] }),
    pq(`Now stack the repaired table under «${d.a.name}» and keep one row per ${d.id}.`, d.a, [S('append', { query: 'Repaired' }), S('distinct', { columns: [d.id] })], { queries: [{ ...d.b, name: 'Repaired', columns: d.b.columns.map(c => c.name === d.from ? { ...c, name: d.to } : c) }], ops: ['append', 'merge', 'distinct', 'rename'] }),
    num('How many rows does the final table have?', merged.rows.length, { explain: `${d.a.rows.length} + ${d.b.rows.length} − 1 repeated.`, traps: [[d.a.rows.length + d.b.rows.length, 'One row was sent in both files.']] }),
    num(`What is the total of «${d.a.columns[2].name}»?`, S1, { traps: [[S0, 'The repeated row is counted twice.']], explain: 'Each row counts once.' }),
    choice('What would you see if you appended without the rename?', Y('Two columns for the same thing, each with nulls', 'Append matches columns by name, not by position.'), O('An error message', 'Append does not complain. That is why it is risky.'), O('Power BI would match them by position', 'It uses names only.'))],
    hints: ['Look for two names with the same meaning.', 'Append first, then remove duplicates on the ID.', 'Add the rows of both files and subtract the repeat.'] }; };
const l2 = { id: 'm03-l2', title: 'Append and schema alignment', minutes: 25, objective: 'Stack files that describe the same thing, even when their columns differ.',
  question: 'Why is the February line column empty?',
  scene: 'The plant sends one file per month. You stacked January and February. The total looks right, but the line chart shows a large "(Blank)" bar for February.',
  prereqs: ['m03-l1'], terms: ['Append', 'Schema', 'Null'], pl300: 'Prepare the data: merge and append queries',
  sources: [learn('Append queries', 'power-query/append-queries'), learn('Combine files overview', 'power-query/combine-files-overview'), learn('Table.Combine', 'powerquery-m/table-combine')],
  tables: [jan, feb],
  predict: { q: 'January has the column «Line». February calls it «LineID». What does append do?', options: [O('It matches them by position', 'Append never uses position. It looks only at names.'), O('It creates both columns and fills the gaps with null', 'Right. That is where the blank bar comes from.', true), O('It stops with an error', 'No error appears, so the fault is easy to miss.')] },
  explain: {
    what: '[[Append]] puts rows under rows. The tables should have the same [[schema]]: the same column names, types and meaning. A merge makes a table **wider**. An append makes it **longer**.',
    why: 'Systems change. A column is renamed, a new one is added, the order moves. Append accepts all of this silently and fills the gaps with nulls.',
    how: 'Before you append, write the headers of each file side by side. Rename to one agreed name, set the same types, remove columns nobody needs. Then append, and check for repeated keys.',
    when: 'Append when the rows are the same **kind** of thing: runs with runs, orders with orders. Never append runs and downtime events. They have a different [[data grain|grain]].',
    where: '**Home > Append Queries**. For many files in one folder use **Get data > Folder** and **Combine & Transform**. It applies the same recipe to each file.' },
  visual: { type: 'compare', sides: [{ t: 'Append: longer', items: ['January 2 rows', '+ February 2 rows', '= 4 rows, same columns'] }, { t: 'Merge: wider', items: ['Runs 4 rows', '+ product name', '= 4 rows, more columns'] }], cap: 'Ask: do I need more rows or more columns?' },
  demo: { lead: 'Append February to January. Look at the column quality of «Line» and «LineID». Then undo it.', type: 'pq', cfg: { source: jan, queries: [feb], ops: ['append', 'merge', 'rename', 'remove'], title: 'Append two months' }, after: 'Renaming afterwards does not help. Both columns already exist. You must align the names in February **before** the append.' },
  worked: { intro: 'Bring January and February together correctly.', steps: [
    ['Compare the headers', '| January | February |\n|---|---|\n| RunID | RunID |\n| Line | **LineID** |\n| Units | Units |'],
    ['Align February', '~~~m\nRenamed = Table.RenameColumns( February, {{"LineID", "Line"}} )\n~~~\nThe pair in braces reads: old name, new name.'],
    ['Append', '~~~m\nCombined = Table.Combine( {January, Renamed} )\n~~~\n«Table.Combine» takes a list of tables, so three months fit in one step.'],
    ['Check', 'Rows: 2 + 2 = 4. Units: 1,130 + 1,130 = 2,260. No nulls in Line.']],
    result: '4 rows with one Line column. The blank bar is gone.' },
  guided: { tables: [jan, feb], parts: [
    pq('Start with February. Give it the January schema.', feb, [S('rename', { column: 'LineID', newName: 'Line' })], { ops: ['rename', 'remove', 'type'] }),
    pq('Append the aligned February to January.', jan, [S('append', { query: 'February aligned' })], { queries: [{ ...feb, name: 'February aligned', columns: jan.columns }], ops: ['append', 'merge'] }),
    choice('March adds a column «Operator» that nobody uses. What do you do?', Y('Remove it from March before the append', 'Otherwise the combined table has a column that is null for January and February.'), O('Add operators to January by hand', 'You would invent data.'), O('Ignore the March file', 'You would lose a month of production.'))],
    hints: ['One rename is enough.', 'More rows means append.', 'Keep only columns that all months share or that somebody needs.'] },
  own: own2,
  desktop: { goal: 'Append two real extracts and see the null trap yourself.', files: ['datasets/dirty/extract_2025_01.csv', 'datasets/dirty/extract_2025_02.csv'], steps: [
    ['Import both files with **Transform data**.', 'two queries.'],
    ['Select the first query, then **Home > Append Queries > Append Queries as New** and choose both tables.', 'a new query with **both** Line and LineID.'],
    ['Look at the column quality of Line.', '40% empty.'],
    ['Go to the February query. Double-click the header «LineID» and type «Line».', 'the step Renamed Columns.'],
    ['Return to the appended query.', '5 rows, one Line column, no empty cells.'],
    ['Right-click each monthly query and clear **Enable load**.', 'their names in italics. Only the combined table is loaded.']],
    m: 'let\n    Source = Table.Combine( {extract_2025_01, extract_2025_02} )\nin\n    Source',
    verify: '5 rows and 2,740 units (520 + 610 + 480 + 540 + 590).', alt: 'The Explore lab shows the same two-column effect.' },
  mistake: { see: 'a large (Blank) category after new files were added.', cause: 'a renamed column. Append created a second column and filled the first with nulls.', fix: 'rename the column in the new file before the append step, and keep a list of agreed names.' },
  interpret: 'The total was right, so nobody complained at first. Only the split by line was wrong. That is why you test a total **and** at least one breakdown after each new file.',
  interview: { q: 'What is the difference between merge and append?', a: 'Append adds rows from tables with the same structure, for example twelve monthly files. Merge adds columns by matching a key, for example a product name for each run. Before an append I align column names and types. Before a merge I check that the key is unique in the lookup table.' },
  review: [choice('Twelve monthly files with the same columns. Which operation?', Y('Append', 'You need more rows.'), O('Merge', 'A merge adds columns.')), choice('How does append decide which columns belong together?', Y('By column name', 'Even a small difference creates a second column.'), O('By position', 'Position plays no role.'), O('By data type', 'It does not compare types.')), num('January has 120 rows, February 110. Four February rows repeat January IDs. How many rows after append and removing duplicates on the ID?', 226, { explain: '120 + 110 − 4.' })] };

const wide = tt('Monthly', 'Line,Jan:whole,Feb:whole,Mar:whole', [['L1', 1000, 1060, 505], ['L2', 610, 590, 622], ['L3', 720, null, 700]]);
const own3 = n => { const d = pick(n, [
  { t: tt('Energy', 'Building,Q1:whole,Q2:whole,Q3:whole', [['Hall A', 400, 380, 350], ['Hall B', 220, null, 210]]), keep: 'Building', cells: 5, a: 'Quarter', v: 'kWh', tot: 1560 },
  { t: tt('Scrap', 'Product,Mon:whole,Tue:whole,Wed:whole,Thu:whole', [['Lid', 4, 6, 3, 5], ['Cup', 2, null, 7, 1], ['Rim', null, 3, 3, 2]]), keep: 'Product', cells: 10, a: 'Day', v: 'Units', tot: 36 },
  { t: tt('Hours', 'Team,Jan:whole,Feb:whole', [['Red', 160, 152], ['Blue', 148, 155], ['Green', null, 120]]), keep: 'Team', cells: 5, a: 'Month', v: 'Hours', tot: 735 }]), N = d.t.rows.length * (d.t.columns.length - 1);
  return { intro: 'This table was made for reading, not for analysis.', tables: [d.t], parts: [
    pq(`Turn it into a long table with the columns «${d.keep}», «${d.a}» and «${d.v}».`, d.t, [S('unpivot', { columns: [d.keep] }), S('rename', { column: 'Attribute', newName: d.a }), S('rename', { column: 'Value', newName: d.v })], { ops: ['unpivot', 'pivot', 'rename', 'group'] }),
    num('How many rows does the long table have?', d.cells, { traps: [[N, 'Unpivot skips null cells. Count only the filled ones.']], explain: 'One row for each filled cell.' }),
    num(`What is the total of «${d.v}»?`, d.tot, { explain: 'Unpivot changes the shape, not the total.' }),
    choice('Next month the file gets one more column. Which command still works without a change?', Y('Unpivot Other Columns, with the label column kept', 'It turns every new column into rows automatically.'), O('Unpivot Only Selected Columns', 'It lists the old columns by name and ignores the new one.'), O('Pivot Column', 'It works in the other direction.'))],
    hints: ['Select the column that describes the row, then unpivot the others.', 'Empty cells produce no row.', 'Rename Attribute and Value at the end.'] }; };
const l3 = { id: 'm03-l3', title: 'Pivot, unpivot and introductory M', minutes: 30, objective: 'Turn a wide spreadsheet into a table Power BI can filter, and read the M behind it.',
  question: 'How do you filter by month when each month is a column?',
  scene: 'The planner keeps output in a spreadsheet: one row per line and one column per month. It is easy to read and hard to analyse. You cannot put a month slicer on it, because "month" is not a column. It is spread over the headers.',
  prereqs: ['m03-l2'], terms: ['Unpivot', 'Pivot', 'M', 'Applied steps'], pl300: 'Prepare the data: pivot, unpivot and transpose data',
  sources: [learn('Unpivot columns', 'power-query/unpivot-column'), learn('Pivot columns', 'power-query/pivot-columns'), learn('M language: let expression', 'powerquery-m/m-spec-introduction')],
  tables: [wide],
  predict: { q: 'The table has 3 lines and 3 months. L3 has no value for February. How many rows after unpivot?', options: [O('3', 'You would still have one row per line. Unpivot creates one row per value.'), O('8', 'Right. 3 × 3 = 9 cells, and the empty one creates no row.', true), O('9', 'Almost. Unpivot leaves out null cells, so L3 in February has no row.')] },
  explain: {
    what: '[[Unpivot]] turns column headers into values. «Jan», «Feb» and «Mar» become rows in one Month column. [[Pivot]] does the reverse: values in rows become columns.',
    why: 'Power BI filters **columns**. When month is a column you can slice by it, sort it, relate it to a calendar and write one measure instead of twelve.',
    how: 'Select the columns that describe the row (here «Line») and choose **Unpivot Other Columns**. You get «Attribute» (the old header) and «Value» (the number). Rename both.',
    when: 'Unpivot whenever headers contain data, such as months, years or machine numbers. Pivot when one record is split over several rows, such as a test with rows for length, width and weight.',
    where: '**Transform > Unpivot Columns**, or right-click the header. **Transform > Pivot Column** asks for the values column and an aggregation.' },
  visual: { type: 'flow', nodes: [{ t: 'Wide', s: 'Line, Jan, Feb, Mar: 3 rows' }, { t: 'Unpivot others', s: 'keep Line', hl: true }, { t: 'Long', s: 'Line, Month, Units: 8 rows' }, { t: 'Slicer works', s: 'Month is now a column' }], cap: 'Good for people: wide. Good for Power BI: long.' },
  demo: { lead: 'Keep «Line» and unpivot the rest. Then rename the two new columns. Open **Generated M code** below the table to see each step in code.', type: 'pq', cfg: { source: wide, ops: ['unpivot', 'rename', 'pivot', 'group', 'type'], title: 'From wide to long' } },
  worked: { intro: 'Read the M code of this query line by line.', steps: [
    ['let and Source', '~~~m\nlet\n    Source = Csv.Document( File.Contents("C:\\data\\monthly_wide.csv") ),\n    Promoted = Table.PromoteHeaders( Source ),\n~~~\n«let» starts the list of steps. Each step has a name, an equals sign, a function and a comma. **M is case sensitive**: «source» is not «Source».'],
    ['Unpivot', '~~~m\n    Long = Table.UnpivotOtherColumns( Promoted, {"Line"}, "Month", "Units" ),\n~~~\nFour arguments: input table, list of columns to keep, name for the old headers, name for the values. So you can name the columns right here.'],
    ['Type', '~~~m\n    Typed = Table.TransformColumnTypes( Long, {{"Units", Int64.Type}} )\n~~~\nThe last step has **no** comma.'],
    ['in', '~~~m\nin\n    Typed\n~~~\n«in» names the step to return. If it names an earlier step, the later ones are ignored.'],
    ['Check the total', 'Wide: 1,000 + 1,060 + 505 + 610 + 590 + 622 + 720 + 700 = 5,807. Long: 8 rows, 5,807. Same total, new shape.']],
    result: '8 rows, 5,807 units and a Month column that you can slice.' },
  guided: { tables: [wide], parts: [
    pq('Unpivot the table. The result needs the columns «Line», «Month» and «Units».', wide, [S('unpivot', { columns: ['Line'] }), S('rename', { column: 'Attribute', newName: 'Month' }), S('rename', { column: 'Value', newName: 'Units' })], { ops: ['unpivot', 'pivot', 'rename', 'remove'] }),
    pq('Another file has one row per measurement. Pivot it, so that each test has one row with the columns «Length» and «Width».', tt('Tests', 'TestID,Property,Value:whole', [['T1', 'Length', 120], ['T1', 'Width', 40], ['T2', 'Length', 118], ['T2', 'Width', 41]]), [S('pivot', { column: 'Property', valueColumn: 'Value', agg: 'sum' })], { ops: ['pivot', 'unpivot', 'group'] }),
    choice('In the M code, one line reads «Typed = Table.TransformColumnTypes( Long, ... )». What is «Long»?', Y('The step before, used as input', 'Each step takes an earlier step by name.'), O('A data type for large numbers', 'It is the name someone gave to a step.'), O('A file name', 'Files appear only in the Source step.'))],
    hints: ['Keep Line, unpivot the rest, rename two columns.', 'The new headers are in Property, the numbers in Value.', 'Follow the names from line to line.'] },
  own: own3,
  desktop: { goal: 'Unpivot the planner\'s file and prove that the total did not change.', files: ['datasets/dirty/monthly_wide.csv'], steps: [
    ['Import «monthly_wide.csv» with **Transform data**.', '3 rows, columns Line, Jan, Feb, Mar and Apr.'],
    ['Right-click the **Line** header and select **Unpivot Other Columns**.', 'Line, Attribute and Value with 11 rows.'],
    ['Rename Attribute to «Month» and Value to «Units». Set Units to Whole Number.', '123 next to Units.'],
    ['Open **View > Advanced Editor**.', 'the function Table.UnpivotOtherColumns.'],
    ['Close & Apply. Build a table visual with Month and Units and add a slicer for Line.', 'a value for each month.']],
    m: 'let\n    Source = Csv.Document( File.Contents("C:\\data\\monthly_wide.csv"), [Delimiter = ",", Encoding = 65001] ),\n    Promoted = Table.PromoteHeaders( Source ),\n    Typed = Table.TransformColumnTypes( Promoted, {{"Jan", Int64.Type}, {"Feb", Int64.Type}, {"Mar", Int64.Type}, {"Apr", Int64.Type}} ),\n    Long = Table.UnpivotOtherColumns( Typed, {"Line"}, "Month", "Units" )\nin\n    Long',
    verify: '11 rows (12 cells minus the empty February value of L3) and 8,162 units in total.', note: 'Set types before the unpivot. An empty text cell is not null yet, so it would create a row.', alt: 'The Explore lab produces the same shape and shows the M code.' },
  mistake: { see: 'April, Aug, Dec, Feb: the months are in alphabetical order.', cause: 'Month is text after the unpivot.', fix: 'add a real month start date or a month number, and use **Sort by column**. Module 7 does this with a calendar.' },
  interpret: 'The missing February value for L3 is now simply an absent row. Before you say "L3 had no output in February", ask whether the line stood still or the planner forgot the entry. The data cannot tell you.',
  interview: { q: 'When would you unpivot data?', a: 'When headers hold data, for example one column per month. Reports need the month as a column, so they can filter, sort and join to a calendar. I keep the descriptive columns and use Unpivot Other Columns, so a new month is included automatically. Then I check that the total is the same before and after.' },
  review: [choice('Headers are 2023, 2024 and 2025. What do you do?', Y('Unpivot the year columns', 'Year should be a column with values.'), O('Pivot', 'That would create more columns.'), O('Append', 'There is only one table.')), num('4 machines × 12 months, 3 empty cells. How many rows after unpivot?', 45, { explain: '48 − 3.', traps: [[48, 'Null cells create no row.']] }), choice('In M, which line has no comma at the end?', Y('The last step before «in»', 'A comma there causes a syntax error.'), O('The Source line', 'It needs a comma if more steps follow.'))] };

const E1 = tt('January', 'RunID,Date,Line,Units:whole,Defects:whole', [['J1', '2025-01-06', 'L1', 520, 11], ['J2', '2025-01-07', 'L2', 610, 9], ['J3', '2025-01-08', 'L1', 480, 12]]), E2 = tt('February', 'RunID,Date,LineID,Units:whole,Defects:whole', [['F1', '2025-02-03', 'L1', 540, 10], ['F2', '2025-02-04', 'L2', 590, 14]]), E3 = tt('March', 'RunID,Date,Line,Defects:whole,Units:whole,Operator', [['M1', '2025-03-03', 'L1', 9, 505, 'Op 4'], ['M2', '2025-03-04', 'L2', 13, 622, 'Op 2'], ['J3', '2025-01-08', 'L1', 12, 480, 'Op 4']]);
const scale = (t, k) => ({ ...t, rows: t.rows.map(r => r.map((v, i) => typeof v === 'number' && t.columns[i].name === 'Units' ? v + k : v)) });
const cpv = n => { const k = pick(n, [0, 40, -30]), [a, b, c] = [E1, E2, E3].map(t => scale(t, k)); const U = 520 + 610 + 480 + 540 + 590 + 505 + 622 + 7 * k, D = 11 + 9 + 12 + 10 + 14 + 9 + 13;
  return { intro: 'Three extracts, three small differences.', tables: [a, b, c], parts: [
    pq('Align February with January.', b, [S('rename', { column: 'LineID', newName: 'Line' })], { ops: ['rename', 'remove', 'type'] }), pq('Align March with January.', c, [S('remove', { columns: ['Operator'] })], { ops: ['rename', 'remove', 'type'] }),
    pq('Combine the three aligned tables and keep one row per run.', a, [S('append', { query: 'February' }), S('append', { query: 'March' }), S('distinct', { columns: ['RunID'] })], { queries: [{ ...b, columns: a.columns }, { name: 'March', columns: c.columns.slice(0, 5), rows: c.rows.map(r => r.slice(0, 5)) }], ops: ['append', 'merge', 'distinct', 'remove'] }),
    num('Total units over the quarter?', U, { traps: [[U + 480 + k, 'Run J3 arrived twice. Count it once.']], explain: 'Seven runs, each counted once.' }), pct('Defect rate over the quarter?', D / U * 100, { tol: 0.03, explain: `${D} ÷ ${U}.` }),
    choice('March lists the columns in another order. Why is that no problem?', Y('Append matches by name', 'Position does not matter.'), O('Power BI sorts all columns first', 'It does not sort them.'), O('It is a problem. The values are swapped', 'Names decide, so the values land correctly.'))],
    hints: ['Write the three header lines under each other and mark the differences.', 'One rename, one removed column, two appends, one distinct.', 'J3 appears in January and in March.'] }; };
export default { id: 'm03', title: 'Transformations', blurb: 'Combine tables without losing, doubling or hiding rows.', lessons: [l1, l2, l3], checkpoint: { id: 'm03-cp', title: 'Combine monthly extracts', minutes: 25, brief: 'The first quarter arrived as three files from two versions of the plant system. Build **one** run table for the quarterly review. Each run must appear once, with one line column.', own: cpv, work: 'In a real job this becomes a folder query: every new monthly file is picked up at refresh. Before you automate it, agree on the column names with the person who creates the export, and add a check that counts repeated run numbers.' } };
