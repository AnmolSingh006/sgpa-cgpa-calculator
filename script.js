(() => {
    "use strict";

    const STORAGE_KEY = "cu_sgpa_cgpa_calc_v1";

    /**
     * Exact Assessment Models from the uploaded university assessment sheets.
     * Every model's weighted marks sum to 100.
     */
    const ASSESSMENT_MODELS = {
        theory: {
            label: "Theory Subject",
            defaultCredits: 3,
            components: [
                { sr: 1, name: "Attendance Marks", max: 2, weight: 2 },
                { sr: 2, name: "Mid-Semester Test-1", max: 20, weight: 10 },
                { sr: 3, name: "Mid-Semester Test-2", max: 20, weight: 10 },
                { sr: 4, name: "External Theory", max: 60, weight: 50 },
                { sr: 5, name: "Assignment", max: 12, weight: 12 },
                { sr: 6, name: "Surprise Test/Quiz", max: 12, weight: 6 },
                { sr: 7, name: "Case Study/Course Project", max: 20, weight: 10 }
            ]
        },
        hybrid: {
            label: "Hybrid Subject",
            defaultCredits: 4,
            components: [
                { sr: 1, name: "Attendance Marks", max: 2, weight: 2 },
                { sr: 2, name: "MST-1 Hybrid", max: 20, weight: 5 },
                { sr: 3, name: "MST-2 Hybrid", max: 20, weight: 5 },
                { sr: 4, name: "Practical assessment-1", max: 30, weight: 7.5 },
                { sr: 5, name: "Practical assessment-2", max: 30, weight: 7.5 },
                { sr: 6, name: "Practical assessment-3/Project Evaluation", max: 30, weight: 7.5 },
                { sr: 7, name: "Case Study or Course Project", max: 20, weight: 5 },
                { sr: 8, name: "Practical Mid Term", max: 30, weight: 7.5 },
                { sr: 9, name: "Surprise Test or Quiz", max: 12, weight: 3 },
                { sr: 10, name: "Assignment Mark", max: 12, weight: 5 },
                { sr: 11, name: "End Term Theory Exam", max: 60, weight: 25 },
                { sr: 12, name: "Practical End Term", max: 40, weight: 20 }
            ]
        },
        practical: {
            label: "Practical Subject",
            defaultCredits: 1,
            components: [
                { sr: 1, name: "External Viva / Voce", max: 40, weight: 40 },
                { sr: 2, name: "Practical Assessment 1", max: 30, weight: 15 },
                { sr: 3, name: "Practical Assessment 2", max: 30, weight: 15 },
                { sr: 4, name: "Practical Assessment 3/Project Evaluation", max: 30, weight: 15 },
                { sr: 5, name: "Practical MST", max: 30, weight: 15 }
            ]
        },
        mcq: {
            label: "MCQ Subject",
            defaultCredits: 1,
            components: [
                { sr: 1, name: "External Theory", max: 60, weight: 50 },
                { sr: 2, name: "Class Room Participation", max: 20, weight: 20 },
                { sr: 3, name: "Class Activities", max: 30, weight: 30 }
            ]
        }
    };

    const GRADE_SCALE = [
        { grade: "A+", points: 10, minPct: 90, range: "90 – 100%" },
        { grade: "A", points: 9, minPct: 80, range: "80 – 89.99%" },
        { grade: "B+", points: 8, minPct: 70, range: "70 – 79.99%" },
        { grade: "B", points: 7, minPct: 60, range: "60 – 69.99%" },
        { grade: "C+", points: 6, minPct: 50, range: "50 – 59.99%" },
        { grade: "C", points: 5, minPct: 45, range: "45 – 49.99%" },
        { grade: "D", points: 4, minPct: 40, range: "40 – 44.99%" },
        { grade: "F", points: 0, minPct: 0, range: "< 40%" }
    ];

    function uid() {
        return Math.random().toString(36).slice(2, 10);
    }

    function createDefaultMarks(type) {
        const model = ASSESSMENT_MODELS[type];
        const marks = {};
        model.components.forEach((c) => {
            marks[c.sr] = "";
        });
        return marks;
    }

    const DEFAULT_STATE = {
        theme: "light",
        activeTab: "sgpa",
        includeCurrentSem: true,
        subjects: [
            {
                id: uid(),
                name: "Data Structures & Algorithms",
                type: "hybrid",
                credits: 4,
                mode: "marks",
                expanded: true,
                directGrade: "A",
                marks: {
                    1: 2, 2: 16, 3: 17, 4: 26, 5: 27, 6: 25,
                    7: 17, 8: 25, 9: 10, 10: 11, 11: 48, 12: 34
                }
            },
            {
                id: uid(),
                name: "Discrete Mathematics",
                type: "theory",
                credits: 3,
                mode: "marks",
                expanded: false,
                directGrade: "A",
                marks: { 1: 2, 2: 17, 3: 16, 4: 49, 5: 11, 6: 10, 7: 17 }
            },
            {
                id: uid(),
                name: "Python Programming Lab",
                type: "practical",
                credits: 1,
                mode: "marks",
                expanded: false,
                directGrade: "A+",
                marks: { 1: 36, 2: 27, 3: 28, 4: 27, 5: 26 }
            },
            {
                id: uid(),
                name: "Aptitude & Reasoning",
                type: "mcq",
                credits: 1,
                mode: "marks",
                expanded: false,
                directGrade: "B+",
                marks: { 1: 46, 2: 16, 3: 24 }
            }
        ],
        semesters: [
            { id: uid(), name: "Semester 1", sgpa: 8.45, credits: 20 },
            { id: uid(), name: "Semester 2", sgpa: 8.72, credits: 22 }
        ]
    };

    let state = loadState();

    // DOM Elements
    const themeToggleBtn = document.getElementById("themeToggleBtn");
    const openImportModalBtn = document.getElementById("openImportModalBtn");
    const loadSampleBtn = document.getElementById("loadSampleBtn");
    const exportCsvBtn = document.getElementById("exportCsvBtn");

    const importModal = document.getElementById("importModal");
    const closeImportModalBtn = document.getElementById("closeImportModalBtn");
    const cancelImportBtn = document.getElementById("cancelImportBtn");
    const applyImportBtn = document.getElementById("applyImportBtn");
    const dropZone = document.getElementById("dropZone");
    const marksheetFileInput = document.getElementById("marksheetFileInput");
    const ocrProgressWrap = document.getElementById("ocrProgressWrap");
    const ocrStatusText = document.getElementById("ocrStatusText");
    const ocrPercentText = document.getElementById("ocrPercentText");
    const ocrProgressBar = document.getElementById("ocrProgressBar");
    const importConfigGrid = document.getElementById("importConfigGrid");
    const importTargetSelect = document.getElementById("importTargetSelect");
    const importNewNameWrap = document.getElementById("importNewNameWrap");
    const importSubjectName = document.getElementById("importSubjectName");
    const importSubjectType = document.getElementById("importSubjectType");
    const importNewCreditsWrap = document.getElementById("importNewCreditsWrap");
    const importSubjectCredits = document.getElementById("importSubjectCredits");
    const importPreviewWrap = document.getElementById("importPreviewWrap");
    const importMatchSummary = document.getElementById("importMatchSummary");
    const importPreviewBody = document.getElementById("importPreviewBody");
    const rawExtractedText = document.getElementById("rawExtractedText");
    const reparseTextBtn = document.getElementById("reparseTextBtn");
    const tabButtons = document.querySelectorAll(".tab-btn");
    const tabPanels = document.querySelectorAll(".tab-panel");

    const subjectListEl = document.getElementById("subjectList");
    const addSubjectBtn = document.getElementById("addSubjectBtn");
    const clearSubjectsBtn = document.getElementById("clearSubjectsBtn");

    const sgpaProgress = document.getElementById("sgpaProgress");
    const sgpaValueEl = document.getElementById("sgpaValue");
    const sgpaStandingBadge = document.getElementById("sgpaStandingBadge");
    const sgpaSubjectCount = document.getElementById("sgpaSubjectCount");
    const sgpaTotalCredits = document.getElementById("sgpaTotalCredits");
    const sgpaCreditPoints = document.getElementById("sgpaCreditPoints");
    const sgpaApproxPct = document.getElementById("sgpaApproxPct");
    const goToCgpaBtn = document.getElementById("goToCgpaBtn");
    const gradeScaleRef = document.getElementById("gradeScaleRef");

    const includeCurrentSemCheck = document.getElementById("includeCurrentSemCheck");
    const currentSemPreview = document.getElementById("currentSemPreview");
    const semesterListEl = document.getElementById("semesterList");
    const addSemesterBtn = document.getElementById("addSemesterBtn");
    const clearSemestersBtn = document.getElementById("clearSemestersBtn");

    const cgpaProgress = document.getElementById("cgpaProgress");
    const cgpaValueEl = document.getElementById("cgpaValue");
    const cgpaStandingBadge = document.getElementById("cgpaStandingBadge");
    const cgpaSemCount = document.getElementById("cgpaSemCount");
    const cgpaTotalCredits = document.getElementById("cgpaTotalCredits");
    const cgpaTotalCreditPoints = document.getElementById("cgpaTotalCreditPoints");
    const cgpaApproxPct = document.getElementById("cgpaApproxPct");

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return structuredClone(DEFAULT_STATE);
            const parsed = JSON.parse(raw);
            return {
                ...structuredClone(DEFAULT_STATE),
                ...parsed,
                subjects: Array.isArray(parsed.subjects) ? parsed.subjects : structuredClone(DEFAULT_STATE.subjects),
                semesters: Array.isArray(parsed.semesters) ? parsed.semesters : structuredClone(DEFAULT_STATE.semesters)
            };
        } catch {
            return structuredClone(DEFAULT_STATE);
        }
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // Ignore storage errors
        }
    }

    const TRASH_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`;

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
    }

    function switchTab(tabName) {
        state.activeTab = tabName;
        saveState();
        tabButtons.forEach((b) => {
            const active = b.dataset.tab === tabName;
            b.classList.toggle("active", active);
            b.setAttribute("aria-selected", String(active));
        });
        tabPanels.forEach((panel) => {
            const active = panel.id === `panel-${tabName}`;
            panel.classList.toggle("active", active);
            panel.hidden = !active;
        });
    }

    function getGradeFromPercentage(pct) {
        const rounded = Math.round(pct * 100) / 100;
        for (const entry of GRADE_SCALE) {
            if (rounded >= entry.minPct) return entry;
        }
        return GRADE_SCALE[GRADE_SCALE.length - 1];
    }

    function getGradeEntryByLabel(label) {
        return GRADE_SCALE.find((g) => g.grade === label) || GRADE_SCALE[GRADE_SCALE.length - 1];
    }

    function computeSubjectResult(subject) {
        const model = ASSESSMENT_MODELS[subject.type] || ASSESSMENT_MODELS.theory;
        if (subject.mode === "grade") {
            const entry = getGradeEntryByLabel(subject.directGrade);
            return {
                totalMarks: null,
                grade: entry.grade,
                points: entry.points
            };
        }

        let totalWeighted = 0;
        model.components.forEach((comp) => {
            const raw = parseFloat(subject.marks?.[comp.sr]);
            if (Number.isFinite(raw) && raw > 0) {
                const clamped = Math.min(comp.max, Math.max(0, raw));
                totalWeighted += (clamped / comp.max) * comp.weight;
            }
        });

        const entry = getGradeFromPercentage(totalWeighted);
        return {
            totalMarks: totalWeighted,
            grade: entry.grade,
            points: entry.points
        };
    }

    function computeSgpaStats() {
        let totalCredits = 0;
        let totalCreditPoints = 0;

        state.subjects.forEach((sub) => {
            const credits = Number(sub.credits) || 0;
            if (credits <= 0) return;
            const res = computeSubjectResult(sub);
            totalCredits += credits;
            totalCreditPoints += credits * res.points;
        });

        const sgpa = totalCredits > 0 ? totalCreditPoints / totalCredits : 0;
        return {
            subjectCount: state.subjects.length,
            totalCredits,
            totalCreditPoints,
            sgpa
        };
    }

    function renderGradeScaleRef() {
        gradeScaleRef.innerHTML = "";
        GRADE_SCALE.forEach((g) => {
            const div = document.createElement("div");
            div.className = "scale-ref-item";
            const left = document.createElement("span");
            left.textContent = `${g.grade} (${g.points})`;
            const right = document.createElement("small");
            right.textContent = g.range;
            div.append(left, right);
            gradeScaleRef.appendChild(div);
        });
    }

    function renderSubjects() {
        subjectListEl.innerHTML = "";

        if (state.subjects.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = "No subjects added yet. Click '+ Add Subject' to start calculating your SGPA.";
            subjectListEl.appendChild(empty);
            updateSgpaSummary();
            return;
        }

        state.subjects.forEach((sub) => {
            const card = document.createElement("div");
            card.className = "subject-card";

            const row = document.createElement("div");
            row.className = "subject-row";

            // Subject Name
            const nameField = document.createElement("div");
            nameField.className = "subject-field span-full";
            const nameLabel = document.createElement("label");
            nameLabel.textContent = "Subject Name";
            const nameInput = document.createElement("input");
            nameInput.type = "text";
            nameInput.value = sub.name;
            nameInput.placeholder = "e.g. Operating Systems";
            nameInput.addEventListener("input", (e) => {
                sub.name = e.target.value;
                saveState();
            });
            nameField.append(nameLabel, nameInput);

            // Subject Type
            const typeField = document.createElement("div");
            typeField.className = "subject-field";
            const typeLabel = document.createElement("label");
            typeLabel.textContent = "Subject Type";
            const typeSelect = document.createElement("select");
            typeSelect.className = "field-select";
            Object.entries(ASSESSMENT_MODELS).forEach(([key, model]) => {
                const opt = document.createElement("option");
                opt.value = key;
                opt.textContent = model.label;
                if (sub.type === key) opt.selected = true;
                typeSelect.appendChild(opt);
            });
            typeSelect.addEventListener("change", (e) => {
                sub.type = e.target.value;
                sub.marks = createDefaultMarks(sub.type);
                sub.expanded = true;
                saveState();
                renderSubjects();
            });
            typeField.append(typeLabel, typeSelect);

            // Credits (Editable)
            const creditField = document.createElement("div");
            creditField.className = "subject-field";
            const creditLabel = document.createElement("label");
            creditLabel.textContent = "Credits";
            const creditInput = document.createElement("input");
            creditInput.type = "number";
            creditInput.min = "0";
            creditInput.max = "20";
            creditInput.step = "0.5";
            creditInput.value = sub.credits;
            creditInput.addEventListener("input", (e) => {
                const val = parseFloat(e.target.value);
                sub.credits = Number.isFinite(val) && val >= 0 ? val : 0;
                saveState();
                updateSgpaSummary();
                updateCgpaSummary();
            });
            creditField.append(creditLabel, creditInput);

            // Result Pill
            const resField = document.createElement("div");
            resField.className = "subject-field";
            const resLabel = document.createElement("label");
            resLabel.textContent = "Result";
            const resPill = document.createElement("div");
            resPill.className = "subject-result-pill";
            const marksText = document.createElement("span");
            const gradeChip = document.createElement("span");
            gradeChip.className = "grade-chip";
            resPill.append(marksText, gradeChip);
            resField.append(resLabel, resPill);

            // Actions
            const actionsDiv = document.createElement("div");
            actionsDiv.className = "subject-actions";
            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "btn-remove";
            removeBtn.innerHTML = TRASH_ICON_SVG;
            removeBtn.title = "Remove subject";
            removeBtn.setAttribute("aria-label", `Remove ${sub.name || "subject"}`);
            removeBtn.addEventListener("click", () => {
                state.subjects = state.subjects.filter((s) => s.id !== sub.id);
                saveState();
                renderSubjects();
            });
            actionsDiv.appendChild(removeBtn);

            row.append(nameField, typeField, creditField, resField, actionsDiv);
            card.appendChild(row);

            // Toolbar: Mode switcher (Assessment Marks vs Direct Grade) + Expand toggle
            const toolbar = document.createElement("div");
            toolbar.className = "subject-toolbar";

            const modeSwitch = document.createElement("div");
            modeSwitch.className = "mode-switch";
            const marksModeBtn = document.createElement("button");
            marksModeBtn.type = "button";
            marksModeBtn.textContent = "Assessment Marks";
            marksModeBtn.classList.toggle("active", sub.mode === "marks");

            const gradeModeBtn = document.createElement("button");
            gradeModeBtn.type = "button";
            gradeModeBtn.textContent = "Direct Grade";
            gradeModeBtn.classList.toggle("active", sub.mode === "grade");

            marksModeBtn.addEventListener("click", () => {
                sub.mode = "marks";
                sub.expanded = true;
                saveState();
                renderSubjects();
            });
            gradeModeBtn.addEventListener("click", () => {
                sub.mode = "grade";
                sub.expanded = false;
                saveState();
                renderSubjects();
            });
            modeSwitch.append(marksModeBtn, gradeModeBtn);
            toolbar.appendChild(modeSwitch);

            if (sub.mode === "marks") {
                const btnGroup = document.createElement("div");
                btnGroup.style.display = "flex";
                btnGroup.style.gap = "6px";
                btnGroup.style.flexWrap = "wrap";

                const importSubBtn = document.createElement("button");
                importSubBtn.type = "button";
                importSubBtn.className = "btn btn-ghost btn-sm";
                importSubBtn.textContent = "Import PDF/Image";
                importSubBtn.addEventListener("click", () => openImportModal(sub.id));

                const toggleBtn = document.createElement("button");
                toggleBtn.type = "button";
                toggleBtn.className = "btn btn-ghost btn-sm";
                toggleBtn.textContent = sub.expanded ? "Hide Assessment Model" : "Enter Assessment Marks";
                toggleBtn.addEventListener("click", () => {
                    sub.expanded = !sub.expanded;
                    saveState();
                    renderSubjects();
                });

                btnGroup.append(importSubBtn, toggleBtn);
                toolbar.appendChild(btnGroup);
            } else {
                const directWrap = document.createElement("div");
                directWrap.className = "direct-grade-inline";
                const lbl = document.createElement("span");
                lbl.textContent = "Grade:";
                const gradeSelect = document.createElement("select");
                gradeSelect.className = "field-select";
                GRADE_SCALE.forEach((g) => {
                    const opt = document.createElement("option");
                    opt.value = g.grade;
                    opt.textContent = `${g.grade} (${g.points} pts)`;
                    if (sub.directGrade === g.grade) opt.selected = true;
                    gradeSelect.appendChild(opt);
                });
                gradeSelect.addEventListener("change", (e) => {
                    sub.directGrade = e.target.value;
                    saveState();
                    refreshSubjectResultUI();
                    updateSgpaSummary();
                    updateCgpaSummary();
                });
                directWrap.append(lbl, gradeSelect);
                toolbar.appendChild(directWrap);
            }

            card.appendChild(toolbar);

            // Expandable Assessment Model Panel
            let assessmentTotalEl = null;
            let footerWeightedEl = null;

            if (sub.mode === "marks" && sub.expanded) {
                const model = ASSESSMENT_MODELS[sub.type] || ASSESSMENT_MODELS.theory;
                const panel = document.createElement("div");
                panel.className = "assessment-panel";

                const aHeader = document.createElement("div");
                aHeader.className = "assessment-header";
                const aTitle = document.createElement("span");
                aTitle.className = "assessment-title";
                aTitle.textContent = `${model.label} — Assessment Model`;
                assessmentTotalEl = document.createElement("span");
                assessmentTotalEl.className = "assessment-total";
                aHeader.append(aTitle, assessmentTotalEl);

                const tableWrap = document.createElement("div");
                tableWrap.className = "table-wrap";
                const table = document.createElement("table");
                table.className = "assessment-table";

                table.innerHTML = `
                    <thead>
                        <tr>
                            <th class="col-sr">#</th>
                            <th>Exam Name</th>
                            <th class="col-num">Obtained</th>
                            <th class="col-num">Max Marks</th>
                            <th class="col-num">Weightage</th>
                            <th class="col-num">Weighted</th>
                        </tr>
                    </thead>
                `;

                const tbody = document.createElement("tbody");
                model.components.forEach((comp) => {
                    const tr = document.createElement("tr");

                    const tdSr = document.createElement("td");
                    tdSr.className = "col-sr";
                    tdSr.textContent = comp.sr;

                    const tdName = document.createElement("td");
                    tdName.textContent = comp.name;

                    const tdObt = document.createElement("td");
                    tdObt.className = "col-num";
                    const input = document.createElement("input");
                    input.type = "number";
                    input.className = "marks-input";
                    input.min = "0";
                    input.max = String(comp.max);
                    input.step = "0.5";
                    input.placeholder = "0";
                    const currentVal = sub.marks?.[comp.sr];
                    if (currentVal !== undefined && currentVal !== "") {
                        input.value = currentVal;
                    }

                    const tdMax = document.createElement("td");
                    tdMax.className = "col-num";
                    tdMax.textContent = comp.max;

                    const tdWeight = document.createElement("td");
                    tdWeight.className = "col-num";
                    tdWeight.textContent = comp.weight;

                    const tdEarned = document.createElement("td");
                    tdEarned.className = "col-num";

                    function updateRowEarned() {
                        const raw = parseFloat(input.value);
                        const isInvalid = Number.isFinite(raw) && (raw < 0 || raw > comp.max);
                        input.classList.toggle("invalid", isInvalid);
                        const clamped = Number.isFinite(raw) ? Math.min(comp.max, Math.max(0, raw)) : 0;
                        const earned = (clamped / comp.max) * comp.weight;
                        tdEarned.textContent = earned.toFixed(2);
                    }

                    input.addEventListener("input", () => {
                        if (!sub.marks) sub.marks = {};
                        sub.marks[comp.sr] = input.value;
                        updateRowEarned();
                        refreshSubjectResultUI();
                        updateSgpaSummary();
                        updateCgpaSummary();
                        saveState();
                    });

                    updateRowEarned();
                    tdObt.appendChild(input);
                    tr.append(tdSr, tdName, tdObt, tdMax, tdWeight, tdEarned);
                    tbody.appendChild(tr);
                });

                const tfoot = document.createElement("tfoot");
                const footRow = document.createElement("tr");
                footRow.innerHTML = `<td colspan="4">Total Weighted Score</td><td class="col-num">100</td>`;
                footerWeightedEl = document.createElement("td");
                footerWeightedEl.className = "col-num";
                footRow.appendChild(footerWeightedEl);
                tfoot.appendChild(footRow);

                table.append(tbody, tfoot);
                tableWrap.appendChild(table);
                panel.append(aHeader, tableWrap);
                card.appendChild(panel);
            }

            function refreshSubjectResultUI() {
                const res = computeSubjectResult(sub);
                marksText.textContent = res.totalMarks !== null ? `${res.totalMarks.toFixed(2)} / 100` : `${res.points} pts`;
                gradeChip.textContent = `${res.grade} (${res.points})`;
                gradeChip.classList.toggle("fail", res.points === 0);
                if (assessmentTotalEl && res.totalMarks !== null) {
                    assessmentTotalEl.textContent = `Total: ${res.totalMarks.toFixed(2)} / 100 (${res.grade})`;
                }
                if (footerWeightedEl && res.totalMarks !== null) {
                    footerWeightedEl.textContent = res.totalMarks.toFixed(2);
                }
            }

            refreshSubjectResultUI();
            subjectListEl.appendChild(card);
        });

        updateSgpaSummary();
    }

    function updateScore(meterEl, valueEl, badgeEl, gpaValue, hasData, emptyText) {
        valueEl.textContent = gpaValue.toFixed(2);
        const ratio = Math.min(1, Math.max(0, gpaValue / 10));
        meterEl.style.width = (ratio * 100) + "%";

        badgeEl.className = "standing-badge";
        if (!hasData) {
            badgeEl.textContent = emptyText;
        } else if (gpaValue >= 8.5) {
            badgeEl.textContent = "Outstanding / Distinction";
            badgeEl.classList.add("good");
        } else if (gpaValue >= 7.0) {
            badgeEl.textContent = "First Class / Good Standing";
            badgeEl.classList.add("good");
        } else if (gpaValue >= 5.0) {
            badgeEl.textContent = "Second Class / Average";
            badgeEl.classList.add("warn");
        } else {
            badgeEl.textContent = "Needs Improvement";
            badgeEl.classList.add("danger");
        }
    }

    function formatNum(n) {
        return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.00$/, "");
    }

    function updateSgpaSummary() {
        const stats = computeSgpaStats();
        sgpaSubjectCount.textContent = stats.subjectCount;
        sgpaTotalCredits.textContent = formatNum(stats.totalCredits);
        sgpaCreditPoints.textContent = formatNum(stats.totalCreditPoints);
        sgpaApproxPct.textContent = `${(stats.sgpa * 10).toFixed(1)}%`;

        updateScore(
            sgpaProgress,
            sgpaValueEl,
            sgpaStandingBadge,
            stats.sgpa,
            stats.totalCredits > 0,
            "Add subjects with credits"
        );

        currentSemPreview.textContent = `${stats.sgpa.toFixed(2)} SGPA · ${formatNum(stats.totalCredits)} Credits`;
    }

    // CGPA Calculator
    function renderSemesters() {
        semesterListEl.innerHTML = "";

        if (state.semesters.length === 0 && !state.includeCurrentSem) {
            const emptyRow = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 5;
            td.style.textAlign = "center";
            td.style.color = "var(--text-muted)";
            td.style.padding = "22px 8px";
            td.textContent = "No semesters added yet. Click '+ Add Semester' or include your current semester.";
            emptyRow.appendChild(td);
            semesterListEl.appendChild(emptyRow);
            updateCgpaSummary();
            return;
        }

        state.semesters.forEach((sem) => {
            const tr = document.createElement("tr");

            const tdName = document.createElement("td");
            const nameInput = document.createElement("input");
            nameInput.type = "text";
            nameInput.value = sem.name;
            nameInput.placeholder = "e.g. Semester 1";
            nameInput.addEventListener("input", (e) => {
                sem.name = e.target.value;
                saveState();
            });
            tdName.appendChild(nameInput);

            const tdSgpa = document.createElement("td");
            const sgpaInput = document.createElement("input");
            sgpaInput.type = "number";
            sgpaInput.min = "0";
            sgpaInput.max = "10";
            sgpaInput.step = "0.01";
            sgpaInput.value = sem.sgpa;
            sgpaInput.addEventListener("input", (e) => {
                const val = parseFloat(e.target.value);
                sem.sgpa = Number.isFinite(val) ? Math.min(10, Math.max(0, val)) : 0;
                updateSemRowPoints();
                updateCgpaSummary();
                saveState();
            });
            tdSgpa.appendChild(sgpaInput);

            const tdCred = document.createElement("td");
            const credInput = document.createElement("input");
            credInput.type = "number";
            credInput.min = "0";
            credInput.max = "60";
            credInput.step = "0.5";
            credInput.value = sem.credits;
            credInput.addEventListener("input", (e) => {
                const val = parseFloat(e.target.value);
                sem.credits = Number.isFinite(val) && val >= 0 ? val : 0;
                updateSemRowPoints();
                updateCgpaSummary();
                saveState();
            });
            tdCred.appendChild(credInput);

            const tdPts = document.createElement("td");
            tdPts.className = "col-points";

            function updateSemRowPoints() {
                const pts = (Number(sem.sgpa) || 0) * (Number(sem.credits) || 0);
                tdPts.textContent = pts.toFixed(2);
            }
            updateSemRowPoints();

            const tdAct = document.createElement("td");
            tdAct.className = "col-actions";
            const rmBtn = document.createElement("button");
            rmBtn.type = "button";
            rmBtn.className = "btn-remove";
            rmBtn.innerHTML = TRASH_ICON_SVG;
            rmBtn.title = "Remove semester";
            rmBtn.addEventListener("click", () => {
                state.semesters = state.semesters.filter((s) => s.id !== sem.id);
                saveState();
                renderSemesters();
            });
            tdAct.appendChild(rmBtn);

            tr.append(tdName, tdSgpa, tdCred, tdPts, tdAct);
            semesterListEl.appendChild(tr);
        });

        updateCgpaSummary();
    }

    function updateCgpaSummary() {
        let totalCredits = 0;
        let totalCreditPoints = 0;
        let semCount = 0;

        state.semesters.forEach((sem) => {
            const cred = Number(sem.credits) || 0;
            const sgpa = Number(sem.sgpa) || 0;
            if (cred > 0) {
                semCount += 1;
                totalCredits += cred;
                totalCreditPoints += sgpa * cred;
            }
        });

        if (state.includeCurrentSem) {
            const current = computeSgpaStats();
            if (current.totalCredits > 0) {
                semCount += 1;
                totalCredits += current.totalCredits;
                totalCreditPoints += current.sgpa * current.totalCredits;
            }
        }

        const cgpa = totalCredits > 0 ? totalCreditPoints / totalCredits : 0;
        cgpaSemCount.textContent = semCount;
        cgpaTotalCredits.textContent = formatNum(totalCredits);
        cgpaTotalCreditPoints.textContent = totalCreditPoints.toFixed(2);
        cgpaApproxPct.textContent = `${(cgpa * 10).toFixed(1)}%`;

        updateScore(
            cgpaProgress,
            cgpaValueEl,
            cgpaStandingBadge,
            cgpa,
            totalCredits > 0,
            "Add semesters to calculate"
        );
    }

    function exportCsv() {
        const headers = ["Subject Name", "Subject Type", "Credits", "Mode", "Marks (/100)", "Grade", "Grade Point", "Credit Points"];
        const rows = state.subjects.map((sub) => {
            const res = computeSubjectResult(sub);
            const credits = Number(sub.credits) || 0;
            const cp = (credits * res.points).toFixed(2);
            const marksStr = res.totalMarks !== null ? res.totalMarks.toFixed(2) : "Direct";
            return [
                sub.name,
                ASSESSMENT_MODELS[sub.type]?.label || sub.type,
                credits,
                sub.mode,
                marksStr,
                res.grade,
                res.points,
                cp
            ]
                .map((v) => `"${String(v).replace(/"/g, '""')}"`)
                .join(",");
        });

        const sgpaStats = computeSgpaStats();
        rows.push(`"TOTAL SGPA","","${sgpaStats.totalCredits}","","","","${sgpaStats.sgpa.toFixed(2)}","${sgpaStats.totalCreditPoints.toFixed(2)}"`);

        const csv = [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "semester-sgpa-report.csv";
        a.click();
        URL.revokeObjectURL(url);
    }

    // Event Listeners
    tabButtons.forEach((btn) => {
        btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    goToCgpaBtn.addEventListener("click", () => {
        state.includeCurrentSem = true;
        includeCurrentSemCheck.checked = true;
        saveState();
        updateCgpaSummary();
        switchTab("cgpa");
    });

    themeToggleBtn.addEventListener("click", () => {
        state.theme = state.theme === "dark" ? "light" : "dark";
        applyTheme(state.theme);
        saveState();
    });

    addSubjectBtn.addEventListener("click", () => {
        state.subjects.push({
            id: uid(),
            name: "",
            type: "theory",
            credits: ASSESSMENT_MODELS.theory.defaultCredits,
            mode: "marks",
            expanded: true,
            directGrade: "A",
            marks: createDefaultMarks("theory")
        });
        saveState();
        renderSubjects();
        updateCgpaSummary();
    });

    clearSubjectsBtn.addEventListener("click", () => {
        state.subjects = [];
        saveState();
        renderSubjects();
        updateCgpaSummary();
    });

    includeCurrentSemCheck.addEventListener("change", (e) => {
        state.includeCurrentSem = e.target.checked;
        saveState();
        renderSemesters();
    });

    addSemesterBtn.addEventListener("click", () => {
        state.semesters.push({
            id: uid(),
            name: `Semester ${state.semesters.length + 1}`,
            sgpa: 8.0,
            credits: 20
        });
        saveState();
        renderSemesters();
    });

    clearSemestersBtn.addEventListener("click", () => {
        state.semesters = [];
        saveState();
        renderSemesters();
    });

    loadSampleBtn.addEventListener("click", () => {
        const currentTheme = state.theme;
        const currentTab = state.activeTab;
        state = structuredClone(DEFAULT_STATE);
        state.theme = currentTheme;
        state.activeTab = currentTab;
        saveState();
        includeCurrentSemCheck.checked = state.includeCurrentSem;
        renderSubjects();
        renderSemesters();
    });

    exportCsvBtn.addEventListener("click", exportCsv);

    // =========================================================================
    // MARKSHEET IMPORT (PDF & SCREENSHOT OCR + ACCURATE PARSER)
    // =========================================================================
    const COMPONENT_ALIASES = {
        "Attendance Marks": ["attendance marks", "attendance"],
        "Mid-Semester Test-1": ["mid-semester test-1", "mid semester test 1", "mst-1", "mst 1", "mid term 1"],
        "Mid-Semester Test-2": ["mid-semester test-2", "mid semester test 2", "mst-2", "mst 2", "mid term 2"],
        "External Theory": ["external theory", "end term theory", "external exam"],
        "Assignment": ["assignment", "assignment mark", "assignments"],
        "Surprise Test/Quiz": ["surprise test/quiz", "surprise test", "quiz"],
        "Case Study/Course Project": ["case study/course project", "case study", "course project"],
        "MST-1 Hybrid": ["mst-1 hybrid", "mst 1 hybrid", "mst-1", "mid-semester test-1"],
        "MST-2 Hybrid": ["mst-2 hybrid", "mst 2 hybrid", "mst-2", "mid-semester test-2"],
        "Practical assessment-1": ["practical assessment-1", "practical assessment 1", "pa-1", "pa 1"],
        "Practical assessment-2": ["practical assessment-2", "practical assessment 2", "pa-2", "pa 2"],
        "Practical assessment-3/Project Evaluation": ["practical assessment-3", "practical assessment 3", "project evaluation", "pa-3", "pa 3"],
        "Case Study or Course Project": ["case study or course project", "case study", "course project"],
        "Practical Mid Term": ["practical mid term", "practical mst", "practical midterm"],
        "Surprise Test or Quiz": ["surprise test or quiz", "surprise test", "quiz"],
        "Assignment Mark": ["assignment mark", "assignment"],
        "End Term Theory Exam": ["end term theory exam", "end term theory", "external theory"],
        "Practical End Term": ["practical end term", "end term practical", "external practical"],
        "External Viva / Voce": ["external viva / voce", "external viva", "viva / voce", "viva voce", "viva"],
        "Practical Assessment 1": ["practical assessment 1", "practical assessment-1", "pa 1", "pa-1"],
        "Practical Assessment 2": ["practical assessment 2", "practical assessment-2", "pa 2", "pa-2"],
        "Practical Assessment 3/Project Evaluation": ["practical assessment 3", "practical assessment-3", "project evaluation", "pa 3", "pa-3"],
        "Practical MST": ["practical mst", "practical mid term", "practical midterm"],
        "Class Room Participation": ["class room participation", "classroom participation", "participation"],
        "Class Activities": ["class activities", "class activity", "activities"]
    };

    let importPreviewMarks = {};

    function normalizeStr(s) {
        return String(s || "")
            .toLowerCase()
            .replace(/[|_]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function detectSubjectTypeFromText(text) {
        const norm = normalizeStr(text);
        if (norm.includes("mst-1 hybrid") || norm.includes("mst 1 hybrid") || norm.includes("practical end term") || norm.includes("end term theory exam")) {
            return "hybrid";
        }
        if (norm.includes("external viva") || norm.includes("viva / voce") || norm.includes("practical mst")) {
            return "practical";
        }
        if (norm.includes("class room participation") || norm.includes("classroom participation") || norm.includes("class activities")) {
            return "mcq";
        }
        return "theory";
    }

    function extractObtainedMarkFromLine(line, matchedAlias, comp) {
        const normLine = normalizeStr(line);
        const idx = normLine.indexOf(matchedAlias);
        const afterText = idx >= 0 ? normLine.slice(idx + matchedAlias.length) : normLine;

        // 1. Explicit "obtained / max" pattern (e.g. "17.5 / 20" or "17.5/20")
        const slashMatch = afterText.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
        if (slashMatch) {
            const num = parseFloat(slashMatch[1]);
            if (Number.isFinite(num) && num >= 0 && num <= comp.max) {
                return num;
            }
        }

        // 2. Extract all numbers after the exam name
        const numMatches = afterText.match(/\d+(?:\.\d+)?/g);
        if (!numMatches || numMatches.length === 0) return null;

        const nums = numMatches.map(Number).filter((n) => Number.isFinite(n) && n >= 0);
        if (nums.length === 0) return null;

        if (nums.length === 1) {
            return nums[0] <= comp.max ? nums[0] : null;
        }

        // Filter out exact max & weight values if there is another distinct valid mark
        const nonMeta = nums.filter((n) => n !== comp.max && n !== comp.weight && n <= comp.max);
        if (nonMeta.length > 0) {
            return nonMeta[0];
        }

        // All remaining numbers equal max or weight (e.g. full marks 2/2 or 20/20)
        const valid = nums.filter((n) => n <= comp.max);
        return valid.length > 0 ? valid[0] : null;
    }

    function parseMarksheetText(text, subjectType) {
        const model = ASSESSMENT_MODELS[subjectType] || ASSESSMENT_MODELS.theory;
        const lines = String(text || "")
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);

        const parsed = {};
        const matchInfo = {};

        model.components.forEach((comp) => {
            const aliases = COMPONENT_ALIASES[comp.name] || [normalizeStr(comp.name)];
            let foundMark = null;
            let matched = false;

            for (const line of lines) {
                const normLine = normalizeStr(line);
                const alias = aliases.find((a) => normLine.includes(a));
                if (alias) {
                    const mark = extractObtainedMarkFromLine(line, alias, comp);
                    if (mark !== null) {
                        foundMark = mark;
                        matched = true;
                        break;
                    }
                }
            }

            parsed[comp.sr] = foundMark !== null ? foundMark : "";
            matchInfo[comp.sr] = matched;
        });

        return { parsed, matchInfo };
    }

    function setOcrProgress(visible, statusText = "", pct = 0) {
        ocrProgressWrap.hidden = !visible;
        if (visible) {
            ocrStatusText.textContent = statusText;
            const rounded = Math.min(100, Math.max(0, Math.round(pct)));
            ocrPercentText.textContent = `${rounded}%`;
            ocrProgressBar.style.width = `${rounded}%`;
        }
    }

    async function extractTextFromPdf(file) {
        if (typeof pdfjsLib === "undefined") {
            throw new Error("PDF.js library did not load. Please check your internet connection.");
        }
        pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";

        setOcrProgress(true, "Reading PDF document...", 15);
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer, isEvalSupported: false }).promise;
        const allLines = [];

        for (let p = 1; p <= pdf.numPages; p++) {
            const page = await pdf.getPage(p);
            const content = await page.getTextContent();
            const rows = [];

            content.items.forEach((item) => {
                const str = item.str.trim();
                if (!str) return;
                const y = item.transform[5];
                const x = item.transform[4];
                let row = rows.find((r) => Math.abs(r.y - y) <= 4);
                if (!row) {
                    row = { y, items: [] };
                    rows.push(row);
                }
                row.items.push({ x, str });
            });

            rows.sort((a, b) => b.y - a.y);
            rows.forEach((r) => {
                r.items.sort((a, b) => a.x - b.x);
                allLines.push(r.items.map((i) => i.str).join(" "));
            });
            setOcrProgress(true, `Reading PDF page ${p} of ${pdf.numPages}...`, 15 + (p / pdf.numPages) * 45);
        }

        const extracted = allLines.join("\n").trim();
        if (extracted.length >= 25) {
            setOcrProgress(false);
            return extracted;
        }

        // Scanned PDF fallback -> render page 1 (and 2 if present) to canvas & OCR
        const ocrTexts = [];
        const pagesToScan = Math.min(pdf.numPages, 3);
        for (let p = 1; p <= pagesToScan; p++) {
            const page = await pdf.getPage(p);
            const viewport = page.getViewport({ scale: 2.0 });
            const canvas = document.createElement("canvas");
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext("2d");
            await page.render({ canvasContext: ctx, viewport }).promise;
            const text = await runOcrOnCanvas(canvas, `Scanning PDF page ${p}/${pagesToScan}`);
            ocrTexts.push(text);
        }
        setOcrProgress(false);
        return ocrTexts.join("\n");
    }

    function preprocessImageToCanvas(img) {
        const scale = img.width < 1400 ? 2 : 1;
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Grayscale + contrast boost for crisp table OCR
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const contrast = 1.35;
        const intercept = 128 * (1 - contrast);
        for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            const boosted = Math.min(255, Math.max(0, gray * contrast + intercept));
            data[i] = boosted;
            data[i + 1] = boosted;
            data[i + 2] = boosted;
        }
        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }

    async function runOcrOnCanvas(canvas, labelPrefix = "Scanning marksheet") {
        if (typeof Tesseract === "undefined") {
            throw new Error("Tesseract OCR library did not load. Please check your internet connection.");
        }
        const result = await Tesseract.recognize(canvas, "eng", {
            logger: (m) => {
                if (m.status === "recognizing text") {
                    setOcrProgress(true, `${labelPrefix}...`, m.progress * 100);
                } else if (m.status) {
                    setOcrProgress(true, `${labelPrefix} (${m.status})...`, 15);
                }
            }
        });
        return result.data.text || "";
    }

    async function extractTextFromImage(file) {
        setOcrProgress(true, "Preparing screenshot for OCR...", 10);
        const url = URL.createObjectURL(file);
        try {
            const img = await new Promise((resolve, reject) => {
                const image = new Image();
                image.onload = () => resolve(image);
                image.onerror = reject;
                image.src = url;
            });
            const canvas = preprocessImageToCanvas(img);
            const text = await runOcrOnCanvas(canvas, "Reading marksheet screenshot");
            setOcrProgress(false);
            return text;
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    function populateImportTargets(preselectId = "new") {
        importTargetSelect.innerHTML = "";
        const newOpt = document.createElement("option");
        newOpt.value = "new";
        newOpt.textContent = "+ Add as New Subject";
        importTargetSelect.appendChild(newOpt);

        state.subjects.forEach((s, idx) => {
            const opt = document.createElement("option");
            opt.value = s.id;
            opt.textContent = `Update: ${s.name || `Subject ${idx + 1}`}`;
            importTargetSelect.appendChild(opt);
        });

        importTargetSelect.value = preselectId;
        toggleNewSubjectFields();
    }

    function toggleNewSubjectFields() {
        const isNew = importTargetSelect.value === "new";
        importNewNameWrap.hidden = !isNew;
        importNewCreditsWrap.hidden = !isNew;
        if (!isNew) {
            const existing = state.subjects.find((s) => s.id === importTargetSelect.value);
            if (existing) {
                importSubjectType.value = existing.type;
                renderImportPreview(rawExtractedText.value, existing.type);
            }
        }
    }

    function renderImportPreview(text, subjectType) {
        const model = ASSESSMENT_MODELS[subjectType] || ASSESSMENT_MODELS.theory;
        const { parsed, matchInfo } = parseMarksheetText(text, subjectType);
        importPreviewMarks = { ...parsed };

        importPreviewBody.innerHTML = "";
        let matchedCount = 0;

        model.components.forEach((comp) => {
            const isMatched = Boolean(matchInfo[comp.sr]);
            if (isMatched) matchedCount += 1;

            const tr = document.createElement("tr");

            const tdSr = document.createElement("td");
            tdSr.className = "col-sr";
            tdSr.textContent = comp.sr;

            const tdName = document.createElement("td");
            tdName.textContent = comp.name;

            const tdInput = document.createElement("td");
            tdInput.className = "col-num";
            const input = document.createElement("input");
            input.type = "number";
            input.className = "marks-input";
            input.min = "0";
            input.max = String(comp.max);
            input.step = "0.5";
            input.placeholder = "0";
            if (importPreviewMarks[comp.sr] !== "") {
                input.value = importPreviewMarks[comp.sr];
            }
            input.addEventListener("input", () => {
                importPreviewMarks[comp.sr] = input.value;
            });
            tdInput.appendChild(input);

            const tdMax = document.createElement("td");
            tdMax.className = "col-num";
            tdMax.textContent = comp.max;

            const tdStatus = document.createElement("td");
            tdStatus.className = "col-num";
            const badge = document.createElement("span");
            badge.className = `match-badge ${isMatched ? "matched" : "missing"}`;
            badge.textContent = isMatched ? "Matched" : "Not found";
            tdStatus.appendChild(badge);

            tr.append(tdSr, tdName, tdInput, tdMax, tdStatus);
            importPreviewBody.appendChild(tr);
        });

        importMatchSummary.textContent = `${matchedCount} / ${model.components.length} components matched`;
        importConfigGrid.hidden = false;
        importPreviewWrap.hidden = false;
        applyImportBtn.disabled = false;
    }

    async function handleMarksheetFile(file) {
        if (!file) return;
        try {
            let text = "";
            if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
                text = await extractTextFromPdf(file);
            } else if (file.type.startsWith("image/")) {
                text = await extractTextFromImage(file);
            } else {
                alert("Please upload a PDF file or an image screenshot (PNG, JPG, WebP).");
                return;
            }

            rawExtractedText.value = text;
            const detectedType = detectSubjectTypeFromText(text);
            importSubjectType.value = detectedType;
            importSubjectCredits.value = ASSESSMENT_MODELS[detectedType].defaultCredits;
            if (!importSubjectName.value.trim()) {
                importSubjectName.value = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
            }
            renderImportPreview(text, detectedType);
        } catch (err) {
            setOcrProgress(false);
            alert(err?.message || "Could not read the uploaded marksheet. You can paste the text manually below.");
            importConfigGrid.hidden = false;
            importPreviewWrap.hidden = false;
        }
    }

    function openImportModal(targetId = "new") {
        populateImportTargets(targetId);
        importModal.hidden = false;
    }

    function closeImportModal() {
        importModal.hidden = true;
        setOcrProgress(false);
    }

    openImportModalBtn.addEventListener("click", () => openImportModal("new"));
    closeImportModalBtn.addEventListener("click", closeImportModal);
    cancelImportBtn.addEventListener("click", closeImportModal);
    importModal.addEventListener("click", (e) => {
        if (e.target === importModal) closeImportModal();
    });

    dropZone.addEventListener("click", () => marksheetFileInput.click());
    dropZone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            marksheetFileInput.click();
        }
    });
    dropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZone.classList.add("drag-over");
    });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
    dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.classList.remove("drag-over");
        if (e.dataTransfer?.files?.[0]) {
            handleMarksheetFile(e.dataTransfer.files[0]);
        }
    });

    marksheetFileInput.addEventListener("change", (e) => {
        if (e.target.files?.[0]) {
            handleMarksheetFile(e.target.files[0]);
            e.target.value = "";
        }
    });

    importTargetSelect.addEventListener("change", toggleNewSubjectFields);
    importSubjectType.addEventListener("change", () => {
        const t = importSubjectType.value;
        importSubjectCredits.value = ASSESSMENT_MODELS[t].defaultCredits;
        renderImportPreview(rawExtractedText.value, t);
    });

    reparseTextBtn.addEventListener("click", () => {
        renderImportPreview(rawExtractedText.value, importSubjectType.value);
    });

    applyImportBtn.addEventListener("click", () => {
        const targetId = importTargetSelect.value;
        const chosenType = importSubjectType.value;

        if (targetId === "new") {
            const creditsVal = parseFloat(importSubjectCredits.value);
            state.subjects.push({
                id: uid(),
                name: importSubjectName.value.trim() || `${ASSESSMENT_MODELS[chosenType].label}`,
                type: chosenType,
                credits: Number.isFinite(creditsVal) && creditsVal >= 0 ? creditsVal : ASSESSMENT_MODELS[chosenType].defaultCredits,
                mode: "marks",
                expanded: true,
                directGrade: "A",
                marks: { ...importPreviewMarks }
            });
        } else {
            const existing = state.subjects.find((s) => s.id === targetId);
            if (existing) {
                existing.type = chosenType;
                existing.mode = "marks";
                existing.expanded = true;
                existing.marks = { ...importPreviewMarks };
            }
        }

        saveState();
        switchTab("sgpa");
        renderSubjects();
        updateCgpaSummary();
        closeImportModal();
    });

    // Initialize
    applyTheme(state.theme);
    switchTab(state.activeTab || "sgpa");
    includeCurrentSemCheck.checked = state.includeCurrentSem;
    renderGradeScaleRef();
    renderSubjects();
    renderSemesters();
})();
