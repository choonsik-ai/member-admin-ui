(() => {
  const INITIAL_MEMBERS = [
    {
      id: "hong01",
      name: "홍길동",
      gender: "남",
      grade: "VIP",
      phone: "010-1234-5678",
      date: "2023-02-14",
      sms: true,
    },
    {
      id: "kim_yj",
      name: "김유진",
      gender: "여",
      grade: "골드",
      phone: "010-2222-3333",
      date: "2024-05-03",
      sms: false,
    },
    {
      id: "lee77",
      name: "이도현",
      gender: "남",
      grade: "일반",
      phone: "010-7777-8888",
      date: "2025-09-21",
      sms: true,
    },
    {
      id: "park_sa",
      name: "박서아",
      gender: "여",
      grade: "실버",
      phone: "010-4545-1212",
      date: "2025-11-30",
      sms: true,
    },
    {
      id: "choi9",
      name: "최민준",
      gender: "남",
      grade: "골드",
      phone: "010-9090-1010",
      date: "2026-03-08",
      sms: false,
    },
  ];

  const ASSET_PATH = "assets/ui-fallback.jpg";
  const GLITCH_DELAY_MS = 1050;
  const OVERLAY_DURATION_MS = 2600;

  let members = [...INITIAL_MEMBERS];
  let filteredMembers = [...members];
  let selectedId = null;
  let interactionCount = 0;
  let assetPreloaded = false;
  let sequenceStarted = false;
  let activeOverlay = null;
  let overlayTimer = null;

  // DOM refs
  const pageWrap = document.getElementById("pageWrap");
  const tbody = document.getElementById("memberTableBody");
  const summaryCount = document.getElementById("summaryCount");
  const summarySms = document.getElementById("summarySms");
  const checkAll = document.getElementById("checkAll");
  const searchName = document.getElementById("searchName");
  const searchGrade = document.getElementById("searchGrade");
  const btnSearch = document.getElementById("btnSearch");
  const btnReset = document.getElementById("btnReset");
  const detailDesc = document.getElementById("detailDesc");

  const fieldId = document.getElementById("fieldId");
  const fieldName = document.getElementById("fieldName");
  const fieldGrade = document.getElementById("fieldGrade");
  const fieldPhone = document.getElementById("fieldPhone");
  const fieldDate = document.getElementById("fieldDate");
  const fieldSms = document.getElementById("fieldSms");
  const genderRadios = document.querySelectorAll('input[name="gender"]');

  const btnAdd = document.getElementById("btnAdd");
  const btnEdit = document.getElementById("btnEdit");
  const btnDelete = document.getElementById("btnDelete");
  const btnConfirm = document.getElementById("btnConfirm");
  const btnCancel = document.getElementById("btnCancel");

  function preloadAsset() {
    if (assetPreloaded) return;
    assetPreloaded = true;
    const img = new Image();
    img.src = ASSET_PATH;
  }

  function renderTable() {
    tbody.innerHTML = "";

    filteredMembers.forEach((member) => {
      const tr = document.createElement("tr");
      tr.dataset.id = member.id;
      if (member.id === selectedId) {
        tr.classList.add("is-selected");
      }
      if (member.anomaly) {
        tr.classList.add("row-anomaly");
      }

      tr.innerHTML = `
        <td><input type="checkbox" class="row-check" data-id="${member.id}" ${member.anomaly ? "disabled" : ""} /></td>
        <td>${member.id}</td>
        <td>${member.name}</td>
        <td>${member.gender}</td>
        <td>${member.grade}</td>
        <td>${member.phone}</td>
        <td>${member.date}</td>
        <td>${member.sms ? "동의" : "거부"}</td>
      `;

      tr.addEventListener("click", (e) => {
        if (e.target.classList.contains("row-check")) {
          recordInteraction(false);
          return;
        }
        selectMember(member);
        recordInteraction(false);
      });

      tbody.appendChild(tr);
    });

    const totalCount = members.length;
    const visibleCount = filteredMembers.length;
    const smsCount = filteredMembers.filter((m) => m.sms).length;

    summaryCount.innerHTML = `조회 <strong>${visibleCount}</strong>명 / 전체 <strong>${totalCount}</strong>명`;
    summarySms.innerHTML = `문자 수신 동의 <strong>${smsCount}</strong>명`;
  }

  function selectMember(member) {
    selectedId = member.id;
    fieldId.value = member.id;
    fieldName.value = member.name;
    fieldGrade.value = member.grade === "???" ? "" : member.grade;
    fieldPhone.value = member.phone;
    fieldDate.value = member.date;
    fieldSms.checked = Boolean(member.sms);

    genderRadios.forEach((radio) => {
      radio.checked = radio.value === member.gender;
    });

    tbody.querySelectorAll("tr").forEach((row) => {
      row.classList.toggle("is-selected", row.dataset.id === selectedId);
    });
  }

  function clearForm() {
    selectedId = null;
    fieldId.value = "";
    fieldName.value = "";
    fieldGrade.value = "";
    fieldPhone.value = "";
    fieldDate.value = "";
    fieldSms.checked = false;
    genderRadios.forEach((radio) => {
      radio.checked = false;
    });
  }

  function applyFilter() {
    const keyword = searchName.value.trim().toLowerCase();
    const grade = searchGrade.value;

    filteredMembers = members.filter((m) => {
      const matchName = !keyword || m.name.toLowerCase().includes(keyword) || m.id.toLowerCase().includes(keyword);
      const matchGrade = grade === "전체" || m.grade === grade;
      return matchName && matchGrade;
    });

    renderTable();
  }

  function recordInteraction(isActionButton) {
    preloadAsset();
    if (sequenceStarted) return;

    interactionCount += 1;

    // A안: 1~2회 정상 동작 후, 3회째 클릭 또는 (1회 이상 조작 후) 등록/수정/삭제 버튼 클릭 시 발동
    if ((isActionButton && interactionCount >= 2) || interactionCount >= 3) {
      triggerSequence();
    }
  }

  function triggerSequence() {
    if (sequenceStarted) return;
    sequenceStarted = true;

    // 1단계: 짧은 이상 징후 (약 1초간 시선 집중 유도)
    pageWrap.classList.add("state-glitch");
    detailDesc.textContent = "뒤를 돌아보지 마세요.";
    detailDesc.classList.add("desc-anomaly");

    const anomalyRow = {
      id: "err_00",
      name: "뒤를 봐",
      gender: "?",
      grade: "???",
      phone: "000-0000-0000",
      date: "0000-00-00",
      sms: false,
      anomaly: true,
    };

    members.push(anomalyRow);
    filteredMembers.push(anomalyRow);
    renderTable();

    setTimeout(() => {
      showOverlay();
    }, GLITCH_DELAY_MS);
  }

  function showOverlay() {
    if (activeOverlay) return;

    const overlay = document.createElement("div");
    overlay.className = "ui-overlay-layer";
    overlay.innerHTML = `
      <img src="${ASSET_PATH}" alt="" class="ui-overlay-img" draggable="false" />
      <div class="ui-overlay-vignette"></div>
    `;

    document.body.appendChild(overlay);
    activeOverlay = overlay;

    // 다음 프레임에 활성화
    requestAnimationFrame(() => {
      overlay.classList.add("is-active");
    });

    overlayTimer = setTimeout(() => {
      dismissOverlay();
    }, OVERLAY_DURATION_MS);
  }

  function dismissOverlay() {
    if (!activeOverlay) return;
    clearTimeout(overlayTimer);

    const target = activeOverlay;
    target.classList.add("is-fading");

    setTimeout(() => {
      if (target.parentNode) {
        target.parentNode.removeChild(target);
      }
      if (activeOverlay === target) {
        activeOverlay = null;
      }
    }, 450);
  }

  // Event bindings
  btnSearch.addEventListener("click", () => {
    applyFilter();
    recordInteraction(false);
  });

  btnReset.addEventListener("click", () => {
    searchName.value = "";
    searchGrade.value = "전체";
    clearForm();
    applyFilter();
    recordInteraction(false);
  });

  checkAll.addEventListener("change", () => {
    const checked = checkAll.checked;
    tbody.querySelectorAll(".row-check:not(:disabled)").forEach((cb) => {
      cb.checked = checked;
    });
    recordInteraction(false);
  });

  [btnAdd, btnEdit, btnDelete].forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!selectedId && btn !== btnAdd) {
        detailDesc.textContent = "먼저 목록에서 회원을 선택하세요.";
      } else {
        detailDesc.textContent = `${btn.textContent} 모드로 전환 중입니다...`;
      }
      recordInteraction(true);
    });
  });

  btnConfirm.addEventListener("click", () => recordInteraction(true));
  btnCancel.addEventListener("click", () => recordInteraction(true));

  // ESC 키로 즉시 닫기 지원
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeOverlay) {
      dismissOverlay();
    }
  });

  // 초기 렌더링
  renderTable();
})();
