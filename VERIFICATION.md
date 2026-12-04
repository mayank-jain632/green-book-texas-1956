# Independent verification, Fall 1956 Texas

I began with the [NYPL source repository](https://github.com/NYPL-publicdomain/greenbooks), the [1956 PDF](https://upload.wikimedia.org/wikipedia/commons/f/fd/The_Negro_Travelers%27_Green_Book_1956.pdf), and individual [Tougaloo entries](https://justice.tougaloo.edu/). I read the app files only after creating a source-text inventory. I could not render the NYPL page images or a PDF page screenshot in this environment: direct NYPL images, the NYPL item, the Wikimedia PDF screenshot tool, and a separate source clone failed. Thus the inventory below is from the PDF's extracted text, checked against NYPL raw OCR where available, and **is not a page-image transcription**.

The source PDF's printed Texas pages 60 to 63 correspond to these app page image IDs: [60, 5206271](https://images.nypl.org/index.php?id=5206271&t=w), [61, 5206272](https://images.nypl.org/index.php?id=5206272&t=w), [62, 5206273](https://images.nypl.org/index.php?id=5206273&t=w), [63, 5206274](https://images.nypl.org/index.php?id=5206274&t=w). The PDF page links are [60](https://upload.wikimedia.org/wikipedia/commons/f/fd/The_Negro_Travelers%27_Green_Book_1956.pdf#page=62), [61](https://upload.wikimedia.org/wikipedia/commons/f/fd/The_Negro_Travelers%27_Green_Book_1956.pdf#page=63), [62](https://upload.wikimedia.org/wikipedia/commons/f/fd/The_Negro_Travelers%27_Green_Book_1956.pdf#page=64), and [63](https://upload.wikimedia.org/wikipedia/commons/f/fd/The_Negro_Travelers%27_Green_Book_1956.pdf#page=65).

## Check results

| Check | Result | Evidence and limit |
| --- | --- | --- |
| A1. Every Texas entry from page images | **Unverified** | The PDF text has 98 entries under 24 town headings, transcribed below. The page images were inaccessible, so ambiguous print cannot be resolved. |
| A2. Missing and extra CSV entries | **Pass against PDF text, unverified against images** | The CSV has 98 rows in the same order. No missing or extra row; no address difference in the extracted text. Nine rows have a town or name text difference described below. |
| A3. Headline listing gaps | **Pass against PDF text** | No Texas heading lies between El Paso and Midland. Along the Houston to Dallas geometry, the next included Texas towns are Corsicana at 5 and 10 miles, and Mexia at 25 miles. The PDF text has no other intervening Texas heading. |
| B1. Tougaloo URLs and status, ordinance, sign labels | **Pass** | All 19 entry URLs loaded. The entry's own three labels match app data, allowing curly versus straight apostrophes in Don't Know. |
| B2. Evidence periods and summaries | **Qualified pass, two resolved period issues** | The summaries fairly paraphrase the pages reviewed. Alba now displays the source's Year of Greatest Interest value, and Grand Saline now uses the source's own timing phrase. These are different source fields, as noted below. |
| B3. Slurs in app text | **Pass for tested text** | The project validator passed and an independent scan of src, public/data, and data found zero flagged files. The source pages themselves contain quoted slurs, which are not reproduced here. |
| C. Independent gap calculation | **Conditional pass** | A separate haversine and segment projection calculation using the cached route geometries reproduced every app table value. It reused the app's geocoded coordinates, which were not independently re-geocoded. |

## Discrepancies and ambiguities

### Green Book text differences, all nine rows

These compare the PDF's extracted text to the CSV. They are **not proven print mismatches** without the page image. All nine are on printed page 61, image ID 5206272. The extracted addresses and CSV addresses match for these rows.

| CSV row | Source page image | PDF extracted town and name | App town and name |
| ---: | --- | --- | --- |
| 8 | [5206272](https://images.nypl.org/index.php?id=5206272&t=w) | Austin; Mrs. W. M. Tear’s Tourist Home | Austin; Mrs. W. M. Tears Tourist Home |
| 14 | [5206272](https://images.nypl.org/index.php?id=5206272&t=w) | Corpus Christie; Horace Crecy’s Tourist Home | Corpus Christi; Horace Crecy's Tourist Home |
| 15 | [5206272](https://images.nypl.org/index.php?id=5206272&t=w) | Corpus Christie; Avalon Restauranut | Corpus Christi; Avalon Restaurant |
| 16 | [5206272](https://images.nypl.org/index.php?id=5206272&t=w) | Corpus Christie; Skylark Restaurant | Corpus Christi; Skylark Restaurant |
| 17 | [5206272](https://images.nypl.org/index.php?id=5206272&t=w) | Corpus Christie; Blue Willow Restaurant | Corpus Christi; Blue Willow Restaurant |
| 18 | [5206272](https://images.nypl.org/index.php?id=5206272&t=w) | Corpus Christie; Square Deal Restaurant | Corpus Christi; Square Deal Restaurant |
| 19 | [5206272](https://images.nypl.org/index.php?id=5206272&t=w) | Corpus Christie; Royal Restaurant | Corpus Christi; Royal Restaurant |
| 20 | [5206272](https://images.nypl.org/index.php?id=5206272&t=w) | Corpus Christie; Fortuna Restaurant | Corpus Christi; Fortuna Restaurant |
| 29 | [5206272](https://images.nypl.org/index.php?id=5206272&t=w) | Dallas; Triple “A” Motel | Dallas; Triple "A" Motel |

The seven Corpus Christie rows include the Avalon name and Horace Crecy’s apostrophe differences. The other two rows concern the Tears apostrophe and Triple A quotation marks. The NYPL raw OCR itself is noisy for this page.

**Resolution:** The existing Green Book names were retained. The extracted text reads "Avalon Restauranut" and "Hourist Home," but the independent audit could not inspect the page images to decide whether they are print typos or OCR errors. [DATA_NOTES.md](DATA_NOTES.md) now states the normalization policy and this uncertainty. No Green Book row was changed.

### Tougaloo checks by entry

The status, ordinance, and sign columns give the source page wording. Typographic apostrophes in Don't Know are treated as equivalent. The app's evidence-period field summarizes comments, not the source Year of Greatest Interest field. Summary fairness is a check of the app paraphrase against each page's comments.

| Source entry | Status | Ordinance | Sign | App period and source check | Summary |
| --- | --- | --- | --- | --- | --- |
| [Irving](https://justice.tougaloo.edu/sundowntown/irving-tx/) | Probable | Don't Know | Perhaps, Some Oral Evidence | About 1950, recalled about 1986; Supported by comment | Fair |
| [Slocum](https://justice.tougaloo.edu/sundowntown/slocum-tx/) | Possible | Don't Know | Don’t Know | not stated; No dated incident | Fair |
| [Rio Grande City](https://justice.tougaloo.edu/sundowntown/rio-grande-city-tx/) | Possible | Don't Know | Don’t Know | not stated; No dated incident | Fair |
| [Vidor](https://justice.tougaloo.edu/sundowntown/vidor-tx/) | Surely | Don't Know | Perhaps, Some Oral Evidence | Sign into the 1970s or early 1980s; events in the early 1990s; Supported by comment | Fair |
| [Alba](https://justice.tougaloo.edu/sundowntown/alba-tx/) | Surely | (blank) | Don’t Know | Year of Greatest Interest: 1990; source field shown exactly | Fair |
| [De Leon](https://justice.tougaloo.edu/sundowntown/de-leon-tx/) | Surely | Don't Know | Yes, Strong Oral Tradition | 1886 and the years after; Supported by comment | Fair |
| [Comanche County](https://justice.tougaloo.edu/sundowntown/comanche-county-tx/) | Surely | Don't Know | Don’t Know | 1886 to 1907; Supported by comment | Fair |
| [Comanche](https://justice.tougaloo.edu/sundowntown/comanche-tx/) | Surely | Don't Know | Don’t Know | 1940 and 2000; Supported by comment | Fair |
| [Big Spring](https://justice.tougaloo.edu/sundowntown/big-spring-tx/) | Probable | Don't Know | Perhaps, Some Oral Evidence | Until World War II; Supported by comment | Fair |
| [Orange](https://justice.tougaloo.edu/sundowntown/orange-tx/) | Possible | Don't Know | Don’t Know | not stated; No dated incident | Fair |
| [Nederland](https://justice.tougaloo.edu/sundowntown/nederland-tx/) | Possible | Don't Know | Perhaps, Some Oral Evidence | 1930s mentioned; Supported by comment | Fair |
| [Port Neches](https://justice.tougaloo.edu/sundowntown/port-neches-tx/) | Possible | Don't Know | Don’t Know | 1930s mentioned; Supported by comment | Fair |
| [Lumberton](https://justice.tougaloo.edu/sundowntown/lumberton-tx/) | Possible | Don't Know | Don’t Know | Early 1970s; Supported by comment | Fair |
| [Evadale](https://justice.tougaloo.edu/sundowntown/evadale-tx/) | Possible | Don't Know | Don’t Know | not stated; No dated incident | Fair |
| [Highland Park](https://justice.tougaloo.edu/sundowntown/highland-park-tx/) | Surely | Don't Know | Don’t Know | 1913 to 2003; Supported by comment | Fair |
| [Sunnyvale](https://justice.tougaloo.edu/sundowntown/sunnyvale-tx/) | Surely | Don't Know | Don’t Know | 1953 to the 1980s court case; Challenge began 1987 | Fair |
| [Everman](https://justice.tougaloo.edu/sundowntown/everman-tx/) | Possible | Don't Know | Perhaps, Some Oral Evidence | not stated; No dated incident | Fair |
| [Grand Saline](https://justice.tougaloo.edu/sundowntown/grand-saline-tx/) | Surely | Don't Know | Perhaps, Some Oral Evidence | Sometime during or after Reconstruction (I was unable to do better than that); source wording used | Fair |
| [Pasadena](https://justice.tougaloo.edu/sundowntown/pasadena-tx/) | Possible | Don't Know | Perhaps, Some Oral Evidence | 1966 to 1969, recalled in 2007; Supported by comment | Fair |

- [Alba's Tougaloo entry](https://justice.tougaloo.edu/sundowntown/alba-tx/) fills **Year of Greatest Interest** with **1990**. The app now displays **Year of Greatest Interest: 1990** in its evidence-period field. That source field does not date a specific incident, and the app summary still says no dated incident is supplied.
- [Grand Saline's Tougaloo entry](https://justice.tougaloo.edu/sundowntown/grand-saline-tx/) dates the reported violence only to **sometime during or after Reconstruction** and says it cannot be dated more precisely. The app now uses the entry's exact timing phrase, without the earlier **1870s** inference. The app summary was not changed.
- [Page image 5206273](https://images.nypl.org/index.php?id=5206273&t=w), printed page 62: **Armstrong's Motel** has no address in the extracted PDF text. [Page image 5206273](https://images.nypl.org/index.php?id=5206273&t=w), printed page 62: **Watson's Hotel** also has no address in the extracted text. The scan must confirm whether both are genuinely blank.

## Towns near each current drive

The full Texas town list in source order is Amarillo, Atlanta, Austin, Beaumont, Corpus Christie, Corsicana, Dallas, El Paso, Fort Worth, Galveston, Henderson, Houston, Marshall, Mexia, Midland, Orange, Paris, Port Arthur, San Antonio, Tyler, Texarkana, Waco, Waxahachie, Wichita Falls. The app normalizes Corpus Christie to Corpus Christi. The following sets use the app's current coordinates, so they are conditional on those placements.

| Drive | 5 and 10 miles | 25 miles |
| --- | --- | --- |
| El Paso to Dallas | El Paso, Midland, Fort Worth, Dallas | Same four towns |
| Houston to Dallas | Houston, Corsicana, Dallas | Houston, Mexia, Corsicana, Waxahachie, Dallas |
| Houston to Orange | Houston, Beaumont, Orange | Houston, Port Arthur, Beaumont, Orange |

## Independent gap arithmetic

I accumulated haversine miles along each cached route and projected each listing point onto every line segment with a local mile scale. I then sorted listings within each buffer by projected mile and measured adjacent distances. This uses separate code in `/tmp/independent_greenbook_metrics.py`, not the app metric function. The cached coordinates are an unresolved dependency.

| Drive | 5 mi | 10 mi | 25 mi | Main bracketing listings |
| --- | ---: | ---: | ---: | --- |
| El Paso to Dallas | 304 | 304 | 304 | C. Williams Tourist Home, El Paso, to Watson's Hotel, Midland |
| Houston to Dallas | 175 | 175 | 151 | Sid's Ranch, Houston, to Mrs. R. Lee Tourist Home, Corsicana, at 5 and 10; to Carleton Hotel, Mexia, at 25 |
| Houston to Orange | 84 | 84 | 77 | La Jayo Hotel, Houston, to Whitney Hotel, Beaumont, at 5 and 10; to Shadowland Restaurant, Port Arthur, at 25 |

**Final finding:** The **304, 175, and 151 mile** figures hold with the current route geometry and geocoded locations. Full independent confirmation is **not complete** until the page images and location placements are separately checked.

## Provisional source-text inventory

This is a transcription of the source PDF's extracted Texas text, not a claim that each letter has been checked in the page image. Categories are inferred from the listing names under the book's common lodging and restaurant heading. Blank addresses mean none appears in the extracted text.

| # | Printed page | Town heading | Listing name | Inferred category | Address in PDF text |
| ---: | ---: | --- | --- | --- | --- |
| 1 | 60 | Amarillo | Watley Hotel | hotel | 112 Van Buren St. |
| 2 | 60 | Amarillo | Tennessee Hotel | hotel | 206 Van Buren St. |
| 3 | 60 | Amarillo | Tom’s Place Restaurant | restaurant | 322 W. Third St. |
| 4 | 60 | Atlanta | Mrs. Lizzie Simon Tourist Home | tourist home | 308 N. Howe St. |
| 5 | 61 | Austin | De Luxe Hotel | hotel | 1103 Navasota St. |
| 6 | 61 | Austin | Mrs. J. W. Frazier Tourist Home | tourist home | 810 E. 13th St. |
| 7 | 61 | Austin | Mrs. J. W. Duncan Tourist Home | tourist home | 1214 E. 7th St. |
| 8 | 61 | Austin | Mrs. W. M. Tear’s Tourist Home | tourist home | 1203 E. 12th St. |
| 9 | 61 | Austin | Porter’s Tourist Home | tourist home | 1315 E. 12th St. |
| 10 | 61 | Beaumont | Whitney Hotel | hotel | 2997 Pine St. |
| 11 | 61 | Beaumont | Hotel Theresa | hotel | 875 Neches St. |
| 12 | 61 | Beaumont | Mrs. B. Rivers Tourist Home | tourist home | 730 Forsythe St. |
| 13 | 61 | Beaumont | Long’s Bar-B-Q | restaurant | 539 Forsythe St. |
| 14 | 61 | Corpus Christie | Horace Crecy’s Tourist Home | tourist home | 1710 Lexington Ave |
| 15 | 61 | Corpus Christie | Avalon Restauranut | restaurant | 1510 Ramirez |
| 16 | 61 | Corpus Christie | Skylark Restaurant | restaurant | 1216 N. Staples |
| 17 | 61 | Corpus Christie | Blue Willow Restaurant | restaurant | 806 Winnebago |
| 18 | 61 | Corpus Christie | Square Deal Restaurant | restaurant | 810 Winnebago |
| 19 | 61 | Corpus Christie | Royal Restaurant | restaurant | 1222 N. Staples St. |
| 20 | 61 | Corpus Christie | Fortuna Restaurant | restaurant | 1307 N. Staples St. |
| 21 | 61 | Corsicana | Mrs. R. Lee Tourist Home | tourist home | 712 E. 4th St. |
| 22 | 61 | Dallas | Bogel Hotel | hotel | 821 Bogel St. |
| 23 | 61 | Dallas | Howard Hotel | hotel | 3118 San Jacinto St. |
| 24 | 61 | Dallas | Lewis Hotel | hotel | 302½ N. Central St. |
| 25 | 61 | Dallas | Powell Hotel | hotel | 3115 State St. |
| 26 | 61 | Dallas | Y.M.C.A. | lodging, type not printed | 2700 Flora St. |
| 27 | 61 | Dallas | Y.W.C.A. | lodging, type not printed | 3525 State St. |
| 28 | 61 | Dallas | 8th St. Motel | motel | 1937 8th St. |
| 29 | 61 | Dallas | Triple “A” Motel | motel | 1839 Ft. Worth Ave. |
| 30 | 61 | Dallas | 2nd Ave. Motel | motel | 214 Long |
| 31 | 61 | Dallas | Green Acres Motel | motel | 1711 McCoy St. |
| 32 | 61 | Dallas | Palm Cafe Restaurant | restaurant | 2213 Hall St. |
| 33 | 61 | Dallas | Shalimar Restaurant | restaurant | 2219 Hall St. |
| 34 | 61 | Dallas | Beaumont Barbeque Restaurant | restaurant | 1815 N. Field |
| 35 | 61 | El Paso | Murray Theater Hotel | hotel | 218 S. Mesa Ave. |
| 36 | 61 | El Paso | Daniel Hotel | hotel | 413 S. Oregon St. |
| 37 | 61 | El Paso | A. Winston Tourist Home | tourist home | 3205 Almeda St. |
| 38 | 61 | El Paso | Mrs. S. W. Stull Tourist House | tourist home | 511 Tornillo |
| 39 | 61 | El Paso | C. Williams Tourist Home | tourist home | 1507 Wyoming St. |
| 40 | 61 | Fort Worth | Y.M.C.A. | lodging, type not printed | 1604 Jones St. |
| 41 | 61 | Fort Worth | Hotel Jim | hotel | 413-15 E. Fifth St. |
| 42 | 61 | Fort Worth | Evan’s Tourist Home | tourist home | 1213 E. Terrell St. |
| 43 | 61 | Fort Worth | Green Leaf Restaurant | restaurant | 315 E. 9th St. |
| 44 | 61 | Fort Worth | Clover Motel | motel | 1901 East 4th St. |
| 45 | 61 | Fort Worth | Mohawk Hotel | hotel | 217 East 15th St. |
| 46 | 62 | Galveston | Oleander Hotel | hotel | 421½ 25th St. |
| 47 | 62 | Galveston | Gus Allen Hotel | hotel | 2710 Ave. F |
| 48 | 62 | Galveston | Mrs. J. Pope Tourist Home | tourist home | 2824 Ave. M |
| 49 | 62 | Galveston | Armstrong’s Motel | motel | (no address in extracted text) |
| 50 | 62 | Galveston | Freeman Tourist Home | tourist home | 1414 29th St. |
| 51 | 62 | Henderson | Chat & Chew Restaurant | restaurant | 615 N. Mill St. |
| 52 | 62 | Houston | Crystal Hotel | hotel | 3308 Lyons Ave. |
| 53 | 62 | Houston | Cooper’s Hotel | hotel | 1011 Dart St. |
| 54 | 62 | Houston | La Jayo Hotel | hotel | 4024 Lyons Ave. |
| 55 | 62 | Houston | Ajapa Hotel | hotel | 2412 Dowling St. |
| 56 | 62 | Houston | New Day Hotel | hotel | 1912 Dowling St. |
| 57 | 62 | Houston | Golden Key Motel | motel | Highways 90A & 59 |
| 58 | 62 | Houston | Sid’s Ranch | lodging, type not printed | 8051 W. Montgomery |
| 59 | 62 | Houston | Lincoln Restaurant | restaurant | Conti & Jenson |
| 60 | 62 | Houston | Eva’s Restaurant | restaurant | 1617 Dowling St. |
| 61 | 62 | Houston | Oriental Restaurant | restaurant | 2751 Lyons Ave. |
| 62 | 62 | Marshall | La Casa Motel | motel | U. S. 80, 2 Miles West |
| 63 | 62 | Marshall | Bailey Tourist Home | tourist home | 1103 W. Grand Ave. |
| 64 | 62 | Mexia | Carleton Hotel | hotel | 1 W. Commerce St. |
| 65 | 62 | Mexia | Mrs. M. Carroll Restaurant | restaurant | 109 N. Belknap St. |
| 66 | 62 | Midland | Watson’s Hotel | hotel | (no address in extracted text) |
| 67 | 62 | Midland | King Sandwich Restaurant | restaurant | 301 N. Lee |
| 68 | 62 | Orange | Monticello Hotel | hotel | 209 Park Ave. |
| 69 | 62 | Paris | Brown Rigg Hotel | hotel | 322 N.E. 2nd St. |
| 70 | 62 | Paris | Mrs. I. Scott Tourist Home | tourist home | 405 N.E. 2nd St. |
| 71 | 62 | Port Arthur | Ritz Hotel | hotel | 708 Texas Ave. |
| 72 | 62 | Port Arthur | Shadowland Restaurant | restaurant | 632 W. 7th St. |
| 73 | 62 | Port Arthur | Tick Tock Restaurant | restaurant | 536 W. 7th St. |
| 74 | 62 | San Antonio | Manhattan Hotel | hotel | 735 E. Commerce |
| 75 | 62 | San Antonio | Nolan Hotel | hotel | 525 Nolan St. |
| 76 | 62 | San Antonio | Ross Hotel | hotel | 126 N. Mesquite St. |
| 77 | 62 | San Antonio | Ritz Motel | motel | 2958 Commerce St. |
| 78 | 62 | San Antonio | Mundy Tourist Home | tourist home | 129 N. Mesquite St. |
| 79 | 62 | San Antonio | Mamie’s Restaurant | restaurant | 1833 E. Houston St. |
| 80 | 62 | San Antonio | Silver Slipper Restaurant | restaurant | 506 S. Gevers |
| 81 | 62 | Tyler | Mrs. Thomas Tourist Home | tourist home | 516 N. Border St. |
| 82 | 62 | Tyler | W. Langston Tourist Home | tourist home | 1010 N. Border St. |
| 83 | 63 | Texarkana | Casino Restaurant | restaurant | 504 West 3rd St. |
| 84 | 63 | Texarkana | Lola Hotel | hotel | 214 Oak St. |
| 85 | 63 | Texarkana | Sunset Motel | motel | 1508 North St. |
| 86 | 63 | Waco | Ebony Motel | motel | Old Dallas Highway |
| 87 | 63 | Waco | College View Motel | motel | East Elm St. |
| 88 | 63 | Waco | Givens Motel | motel | 1225½ Elm St. |
| 89 | 63 | Waco | B. Ashford Tourist Home | tourist home | 902 N. 8th St. |
| 90 | 63 | Waco | Harlem Restaurant | restaurant | 123 Bridge St. |
| 91 | 63 | Waco | Ideal Restaurant | restaurant | 902 N. 8th St. |
| 92 | 63 | Waxahachie | Mrs. M. Johnson Tourist Home | tourist home | 427 E. Main St. |
| 93 | 63 | Waxahachie | Mrs. N. Lowe Tourist Home | tourist home | 418 E. Main St. |
| 94 | 63 | Waxahachie | Mrs. N. Jones Tourist Home | tourist home | 430 E. Main St. |
| 95 | 63 | Wichita Falls | Bridges Hotel | hotel | 404 Sullivan St. |
| 96 | 63 | Wichita Falls | E. B. Jeffrey Tourist Home | tourist home | 509 Juarez St. |
| 97 | 63 | Wichita Falls | Mrs. L. Winson Tourist Home | tourist home | 607 Juarez St. |
| 98 | 63 | Wichita Falls | Plaza Hotel | hotel | 423 Flood St. |
