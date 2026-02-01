document.addEventListener('DOMContentLoaded', () => {
    // ---- Data ----
    const VERBS = [
      ["arise", "arose", "arisen"],
      ["become", "became", "become"],
      ["begin", "began", "begun"],
      ["bend", "bent", "bent"],
      ["bet", "bet", "bet"],
      ["bind", "bound", "bound"],
      ["bite", "bit", "bitten"],
      ["bleed", "bled", "bled"],
      ["blow", "blew", "blown"],
      ["break", "broke", "broken"],
      ["breed", "bred", "bred"],
      ["bring", "brought", "brought"],
      ["build", "built", "built"],
      ["burn", "burn", "burnt"],
      ["burst", "burst", "burst"],
      ["buy", "bought", "bought"],
      ["catch", "caught", "caught"],
      ["choose", "chose", "chosen"],
      ["cling", "clung", "clung"],
      ["come", "came", "come"],
      ["cost", "cost", "cost"],
      ["creep", "crept", "crept"],
      ["cut", "cut", "cut"],
      ["deal", "dealt", "dealt"],
      ["dig", "dug", "dug"],
      ["do", "did", "done"],
      ["draw", "drew", "drawn"],
      ["dream", "dreamt", "dreamt"],
      ["drink", "drank", "drunk"],
      ["drive", "drove", "driven"],
      ["dwell", "dwelt", "dwelt"],
      ["eat", "ate", "eaten"],
      ["fall", "fell", "fallen"],
      ["feed", "fed", "fed"],
      ["feel", "felt", "felt"],
      ["fight", "fought", "fought"],
      ["find", "found", "found"],
      ["flee", "fled", "fled"],
      ["fling", "flung", "flung"],
      ["fly", "flew", "flown"],
      ["forbid", "forbade", "forbidden"],
      ["forget", "forgot", "forgotten"],
      ["forgive", "forgave", "forgiven"],
      ["freeze", "froze", "frozen"],
      ["get", "got", "got"],
      ["give", "gave", "given"],
      ["go", "went", "gone"],
      ["grind", "ground", "ground"],
      ["grow", "grew", "grown"],
      ["hang", "hung", "hung"],
      ["have", "had", "had"],
      ["hear", "heard", "heard"],
      ["hide", "hid", "hidden"],
      ["hit", "hit", "hit"],
      ["hold", "held", "held"],
      ["hurt", "hurt", "hurt"],
      ["keep", "kept", "kept"],
      ["kneel", "knelt", "knelt"],
      ["know", "knew", "known"],
      ["lay", "laid", "laid"],
      ["lead", "led", "led"],
      ["lean", "leant", "leant"],
      ["leap", "leapt", "leapt"],
      ["learn", "learnt", "learnt"],
      ["leave", "left", "left"],
      ["lend", "lent", "lent"],
      ["let", "let", "let"],
      ["lie", "lay", "lain"],
      ["light", "lit", "lit"],
      ["lose", "lost", "lost"],
      ["make", "made", "made"],
      ["mean", "meant", "mean"],
      ["meet", "met", "met"],
      ["pay", "paid", "paid"],
      ["put", "put", "put"],
      ["read", "read", "read"],
      ["ride", "rode", "ridden"],
      ["ring", "rang", "rung"],
      ["rise", "rose", "risen"],
      ["run", "ran", "run"],
      ["say", "said", "said"],
      ["see", "saw", "seen"],
      ["sell", "sold", "sold"],
      ["send", "sent", "sent"],
      ["set", "set", "set"],
      ["shake", "shook", "shaken"],
      ["shine", "shone", "shone"],
      ["shoot", "shot", "shot"],
      ["show", "showed", "shown"],
      ["shrink", "shrank", "shrunk"],
      ["shut", "shut", "shut"],
      ["sing", "sang", "sung"],
      ["sink", "sank", "sunk"],
      ["sit", "sat", "sat"],
      ["sleep", "slept", "slept"],
      ["slide", "slid", "slid"],
      ["sling", "slung", "slung"],
      ["smell", "smelt", "smelt"],
      ["speak", "spoke", "spoken"],
      ["spend", "spent", "spent"],
      ["spit", "spat", "spat"],
      ["split", "split", "split"],
      ["spread", "spread", "spread"],
      ["spring", "sprang", "sprung"],
      ["stand", "stood", "stood"],
      ["steal", "stole", "stolen"],
      ["stick", "stuck", "stuck"],
      ["sting", "stung", "stung"],
      ["stink", "stank", "stunk"],
      ["strike", "struck", "struck"],
      ["swear", "swore", "sworn"],
      ["sweep", "swept", "swept"],
      ["swim", "swam", "swum"],
      ["swing", "swung", "swung"],
      ["take", "took", "taken"],
      ["teach", "taught", "taught"],
      ["tear", "tore", "torn"],
      ["tell", "told", "told"],
      ["think", "thought", "thought"],
      ["throw", "threw", "thrown"],
      ["understand", "understood", "understood"],
      ["wake", "woke", "woken"],
      ["wear", "wore", "worn"],
      ["weep", "wept", "wept"],
      ["win", "won", "won"],
      ["write", "wrote", "written"]
    ];

    // ---- Helpers ----
    const norm = (s) => (s ?? "").trim().toLowerCase();
    const pickNUnique = (arr, n) => {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy.slice(0, Math.min(n, copy.length));
    };

    // ---- State ----
    const TOTAL_ROUNDS = 10;
    let gameActive = false;
    let rounds = [];
    let idx = 0;
    let score = 0;
    let mistakes = []; // {base, correctPast, correctPart, userPast, userPart, type}

    // ---- UI ----
    const el = (id) => document.getElementById(id);

    const promptWord = el("promptWord");
    const hintLine = el("hintLine");
    const inpPast = el("inpPast");
    const inpPart = el("inpPart");

    const roundNow = el("roundNow");
    const roundTotal = el("roundTotal");
    const poolSize = el("poolSize");
    const scoreNow = el("scoreNow");

    const btnNew = el("btnNew");
    const btnGiveUp = el("btnGiveUp");
    const btnSubmit = el("btnSubmit");
    const btnSkip = el("btnSkip");

    const statusLine = el("statusLine");
    const barFill = el("barFill");
    const progressText = el("progressText");

    const resultsBox = el("resultsBox");
    const finalHits = el("finalHits");
    const finalTotal = el("finalTotal");
    const errorsWrap = el("errorsWrap");

    roundTotal.textContent = String(TOTAL_ROUNDS);
    poolSize.textContent = String(VERBS.length);

    function setInputsEnabled(on) {
        inpPast.disabled = !on;
        inpPart.disabled = !on;
        btnSubmit.disabled = !on;
        btnSkip.disabled = !on;
    }

    function resetUIForNewGame() {
        resultsBox.classList.remove("show");
        errorsWrap.innerHTML = "";
        statusLine.textContent = "";
        statusLine.className = "statusLine";
        hintLine.textContent = "Írd be a két alakot, majd Enter / Beküld.";
        setInputsEnabled(true);
    }

    function updateProgress() {
        roundNow.textContent = String(gameActive ? (idx + 1) : 0);
        scoreNow.textContent = String(score);

        const done = gameActive ? idx : 0;
        const pct = gameActive ? (done / TOTAL_ROUNDS) * 100 : 0;
        barFill.style.width = pct + "%";

        if (!gameActive) {
            progressText.textContent = "—";
        } else {
            progressText.innerHTML = `Kör <strong>${idx + 1}</strong> / ${TOTAL_ROUNDS}`;
        }
    }

    function showCurrentPrompt() {
        const [base] = rounds[idx];
        promptWord.textContent = base;
        inpPast.value = "";
        inpPart.value = "";
        statusLine.textContent = "";
        statusLine.className = "statusLine";
        inpPast.focus();
        updateProgress();
    }

    function endGame() {
        gameActive = false;
        setInputsEnabled(false);

        // progress bar full
        barFill.style.width = "100%";
        progressText.innerHTML = `Kész. Pont: <strong>${score}</strong> / ${TOTAL_ROUNDS}`;

        finalHits.textContent = String(score);
        finalTotal.textContent = String(TOTAL_ROUNDS);

        // mistakes table
        if (mistakes.length === 0) {
            errorsWrap.innerHTML = `<p class="statusLine"><span class="tag good">Hibátlan</span> Mind a 10 jó.</p>`;
        } else {
            const rows = mistakes.map((m, i) => {
                const user = `${m.userPast || "—"} / ${m.userPart || "—"}`;
                const corr = `${m.correctPast} / ${m.correctPart}`;
                return `
            <tr>
              <td>${i + 1}</td>
              <td><strong>${m.base}</strong></td>
              <td>${corr}</td>
              <td>${user}</td>
              <td><span class="tag bad">${m.type}</span></td>
            </tr>
          `;
            }).join("");

            errorsWrap.innerHTML = `
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Ige</th>
                <th>Helyes (V2 / V3)</th>
                <th>Te (V2 / V3)</th>
                <th>Státusz</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <p class="statusLine" style="margin-top:10px;">
            Tipp: írd ki magadnak a hibásakat, és indíts új játékot.
          </p>
        `;
        }

        resultsBox.classList.add("show");
        promptWord.textContent = "—";
        hintLine.textContent = "Indíts új játékot a folytatáshoz.";
        roundNow.textContent = "0";
    }

    function gradeAndAdvance(userPastRaw, userPartRaw, isSkip = false) {
        const [base, past, part] = rounds[idx];

        const userPast = norm(userPastRaw);
        const userPart = norm(userPartRaw);

        const okPast = userPast === norm(past);
        const okPart = userPart === norm(part);

        if (!isSkip && okPast && okPart) {
            score += 1;
            statusLine.innerHTML = `<span class="ok">Jó.</span> (${past} / ${part})`;
        } else {
            const type = isSkip ? "kihagyva" : "hibás";
            statusLine.innerHTML = `<span class="no">Nem jó.</span> Helyes: <strong>${past}</strong> / <strong>${part}</strong>`;
            mistakes.push({
                base,
                correctPast: past,
                correctPart: part,
                userPast: userPastRaw.trim(),
                userPart: userPartRaw.trim(),
                type
            });
        }

        // next
        idx += 1;
        if (idx >= TOTAL_ROUNDS) {
            endGame();
        } else {
            // small delay so feedback is visible
            setTimeout(showCurrentPrompt, 450);
        }

        scoreNow.textContent = String(score);
    }

    function startNewGame() {
        rounds = pickNUnique(VERBS, TOTAL_ROUNDS);
        idx = 0;
        score = 0;
        mistakes = [];
        gameActive = true;

        resetUIForNewGame();
        updateProgress();
        showCurrentPrompt();
    }

    // ---- Events ----
    btnNew.addEventListener("click", startNewGame);

    btnGiveUp.addEventListener("click", () => {
        if (!gameActive) return;
        // Mark remaining as skipped (so you still see them in the final list)
        while (idx < TOTAL_ROUNDS) {
            const [base, past, part] = rounds[idx];
            mistakes.push({
                base,
                correctPast: past,
                correctPart: part,
                userPast: "",
                userPart: "",
                type: "feladva"
            });
            idx += 1;
        }
        endGame();
    });

    btnSubmit.addEventListener("click", () => {
        if (!gameActive) return;
        gradeAndAdvance(inpPast.value, inpPart.value, false);
    });

    btnSkip.addEventListener("click", () => {
        if (!gameActive) return;
        gradeAndAdvance("", "", true);
    });

    // Enter = submit, Shift+Enter = skip
    document.addEventListener("keydown", (e) => {
        if (!gameActive) return;
        if (e.key === "Enter") {
            e.preventDefault();
            if (e.shiftKey) {
                gradeAndAdvance("", "", true);
            } else {
                gradeAndAdvance(inpPast.value, inpPart.value, false);
            }
        }
    });

    // initial
    setInputsEnabled(false);
    hintLine.textContent = "Nyomj Új játékot.";
    updateProgress();
});
