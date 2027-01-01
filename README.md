# SGPA & CGPA Calculator

[Open the calculator](https://anmolsingh006.github.io/sgpa-cgpa-calculator/)

Calculate your semester grade point average (SGPA) from marks or letter grades, then combine semesters to find your cumulative grade point average (CGPA). Both calculations use a 10-point scale and weight results by credits.

## Getting started

The calculator opens with sample subjects and semesters on your first visit. Use **Clear All** on each tab before entering your own records. **Sample Data** replaces the entries on both tabs.

1. In **SGPA Calculator**, select **Add Subject**. Enter the subject name, type and credits.
2. Enter assessment marks or choose a letter grade. Theory, hybrid, practical and MCQ subjects each have their own assessment weights.
3. Repeat for each subject. The SGPA summary updates as you type. Use **Export CSV** to download the current semester’s subject report.
4. In **CGPA Calculator**, select **Add Semester** for each completed semester. Enter its SGPA and total credits.
5. Select **Include Current Semester from SGPA tab** to count your current subjects. Leave it unchecked if you already entered that semester manually.

## Importing a marksheet

Select **Import Marksheet** and choose a PDF or a PNG, JPG or WebP screenshot. Choose a new or existing subject, check the subject type and review the extracted marks before selecting **Apply Marks to Subject**.

If a value is missing or incorrect, edit it in the preview. You can also paste the marksheet text under **View extracted text / paste manually** and select **Re-Parse Text**.

## How the calculations work

**SGPA** is the sum of each subject’s credits multiplied by its grade points, divided by total subject credits.

| Subject | Credits | Grade | Grade points | Credit points |
| --- | ---: | :---: | ---: | ---: |
| Mathematics | 3 | A+ | 10 | 30 |
| Programming Lab | 1 | C+ | 6 | 6 |
| **Total** | **4** | | | **36** |

The semester SGPA is **36 ÷ 4 = 9.00**.

**CGPA** uses the same method across semesters. If the previous semester had 12 credits at 8.00 and this semester has 4 credits at 9.00, the CGPA is **(12 × 8.00 + 4 × 9.00) ÷ 16 = 8.25**.

### Grade scale

| Minimum weighted score out of 100 | Grade | Grade points |
| ---: | :---: | ---: |
| 90 | A+ | 10 |
| 80 | A | 9 |
| 70 | B+ | 8 |
| 60 | B | 7 |
| 50 | C+ | 6 |
| 45 | C | 5 |
| 40 | D | 4 |
| 0 | F | 0 |

The displayed percentage is an estimate calculated as GPA × 10. Check your institution’s grading and conversion rules before using it for official purposes.

## Running locally

Clone the repository and start a local server with Python 3.

```sh
git clone https://github.com/AnmolSingh006/sgpa-cgpa-calculator.git
cd sgpa-cgpa-calculator
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). The app uses HTML, CSS and vanilla JavaScript with no build step. Marksheet imports use PDF.js and Tesseract.js loaded from a CDN and require internet access.

Entries are saved in the current browser’s local storage. They do not sync across devices. Export your subject report before clearing browser data.

## Deployment

GitHub Pages publishes the repository root from the `main` branch. Changes pushed to `main` trigger a new deployment.
