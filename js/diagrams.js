(function () {
  function createDefaultPhoneState(step) {
    return {
      step: typeof step === "number" ? step : 1,
      role: "member",
      vetoes: [],
      memberLikes: [],
      hostPickedVenueId: null,
      claimedDish1: true,
      claimedDish2: true,
      drinkQty: 1,
      paidByMember: false,
      hostConfirmed: false,
      helpOpen: false,
      openTipId: null
    };
  }

  function formatVnd(amount, lang) {
    const formatted = Math.round(amount).toLocaleString("vi-VN").replace(/,/g, ".");
    return lang === "vi" ? `${formatted}đ` : `${formatted} VND`;
  }

  function renderVietQrSvg() {
    // Stylized, high-contrast deterministic matrix SVG on pure #FFFFFF ground
    const blocks = [
      // Top-left, top-right, bottom-left finder patterns are drawn explicitly below
      // Timing & alignment modules
      [9, 2], [11, 2], [13, 2], [10, 4], [12, 4], [14, 4],
      [2, 9], [4, 9], [6, 9], [8, 9], [10, 9], [12, 9], [15, 9], [17, 9], [19, 9],
      [9, 6], [9, 8], [9, 10], [9, 12], [9, 14], [9, 16], [9, 18],
      [2, 11], [5, 11], [7, 11], [11, 11], [13, 11], [16, 11], [18, 11], [20, 11],
      [3, 13], [6, 13], [8, 13], [10, 13], [14, 13], [15, 13], [19, 13],
      [2, 15], [4, 15], [7, 15], [11, 15], [12, 15], [16, 15], [17, 15], [20, 15],
      [9, 17], [11, 17], [13, 17], [15, 17], [18, 17],
      [10, 19], [12, 19], [14, 19], [16, 19], [17, 19], [20, 19],
      [11, 20], [15, 20], [18, 20], [19, 20],
      [14, 14], [15, 15], [17, 14], [18, 16], [19, 18]
    ];
    const rects = blocks
      .map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1"/>`)
      .join("");
    return `
      <svg class="phone-qr-svg" viewBox="0 0 23 23" width="108" height="108" role="img" aria-label="VietQR preview code" shape-rendering="crispEdges">
        <rect x="0" y="0" width="23" height="23" fill="#ffffff"/>
        <g fill="#0f172a">
          <!-- Top-left finder -->
          <path d="M1,1 h7 v7 h-7 z M2,2 v5 h5 v-5 z M3,3 h3 v3 h-3 z"/>
          <!-- Top-right finder -->
          <path d="M15,1 h7 v7 h-7 z M16,2 v5 h5 v-5 z M17,3 h3 v3 h-3 z"/>
          <!-- Bottom-left finder -->
          <path d="M1,15 h7 v7 h-7 z M2,16 v5 h5 v-5 z M3,17 h3 v3 h-3 z"/>
          <!-- Bottom-right alignment ring -->
          <path d="M15,15 h5 v5 h-5 z M16,16 v3 h3 v-3 z"/>
          <rect x="17" y="17" width="1" height="1"/>
          ${rects}
        </g>
      </svg>`;
  }

  function renderDineSyncInner(lang, state, compact) {
    const isVi = lang === "vi";
    const vetoes = new Set(state.vetoes || []);
    const likes = new Set(state.memberLikes || []);

    const rawVenues = [
      {
        id: "hotpot",
        name: isVi ? "Lẩu Thái Hải Sản" : "Thai Seafood Hotpot",
        distance: "320m",
        pricePerPerson: isVi ? "~140.000đ / người" : "~140.000 VND / person",
        isSoup: true,
        over100: true,
        cooldown: false,
        base: 92,
        dish1: {
          title: isVi ? "Nồi lẩu Thái hải sản" : "Thai Seafood Hotpot",
          total: 320000,
          shareWithLan: 80000,
          descOn: isVi ? "4 người cùng ăn · 80.000đ/người" : "4 sharing · 80.000 VND each",
          descOff: isVi ? "3 người ăn · Chạm để tham gia" : "3 sharing · Tap to join",
          short: isVi ? "Lẩu" : "Hotpot"
        },
        dish2: {
          title: isVi ? "Đĩa bò Mỹ nhúng lẩu" : "US Beef Hotpot Plate",
          total: 150000,
          shareWithLan: 50000,
          descOn: isVi ? "3 người cùng ăn · 50.000đ/người" : "3 sharing · 50.000 VND each",
          descOff: isVi ? "2 người ăn · Chạm để tham gia" : "2 sharing · Tap to join",
          short: isVi ? "Bò" : "Beef"
        },
        drink: {
          title: isVi ? "Bia Tiger · Tổng bàn 3 lon" : "Tiger Beer · 3 cans total",
          unitPrice: 25000,
          unitLabel: isVi ? "lon" : "can",
          unitPriceText: isVi ? "25.000đ / lon" : "25.000 VND / can",
          short: isVi ? "bia" : "beer"
        }
      },
      {
        id: "bbq",
        name: isVi ? "Nướng Bò & Hải Sản" : "BBQ Beef & Seafood",
        distance: "450m",
        pricePerPerson: isVi ? "~150.000đ / người" : "~150.000 VND / person",
        isSoup: false,
        over100: true,
        cooldown: false,
        base: 88,
        dish1: {
          title: isVi ? "Combo sườn nướng tảng" : "Grilled Pork Rib Combo",
          total: 360000,
          shareWithLan: 90000,
          descOn: isVi ? "4 người cùng ăn · 90.000đ/người" : "4 sharing · 90.000 VND each",
          descOff: isVi ? "3 người ăn · Chạm để tham gia" : "3 sharing · Tap to join",
          short: isVi ? "Sườn" : "Ribs"
        },
        dish2: {
          title: isVi ? "Bạch tuộc nướng sa tế" : "Spicy Grilled Octopus",
          total: 180000,
          shareWithLan: 60000,
          descOn: isVi ? "3 người cùng ăn · 60.000đ/người" : "3 sharing · 60.000 VND each",
          descOff: isVi ? "2 người ăn · Chạm để tham gia" : "2 sharing · Tap to join",
          short: isVi ? "Bạch tuộc" : "Octopus"
        },
        drink: {
          title: isVi ? "Bia Tiger · Tổng bàn 3 lon" : "Tiger Beer · 3 cans total",
          unitPrice: 25000,
          unitLabel: isVi ? "lon" : "can",
          unitPriceText: isVi ? "25.000đ / lon" : "25.000 VND / can",
          short: isVi ? "bia" : "beer"
        }
      },
      {
        id: "rice",
        name: isVi ? "Cơm Niêu Gia Đình" : "Family Claypot Rice",
        distance: "250m",
        pricePerPerson: isVi ? "~85.000đ / người" : "~85.000 VND / person",
        isSoup: false,
        over100: false,
        cooldown: true,
        base: 72,
        dish1: {
          title: isVi ? "Mâm cơm niêu & cá kho" : "Claypot Rice & Braised Fish",
          total: 240000,
          shareWithLan: 60000,
          descOn: isVi ? "4 người cùng ăn · 60.000đ/người" : "4 sharing · 60.000 VND each",
          descOff: isVi ? "3 người ăn · Chạm để tham gia" : "3 sharing · Tap to join",
          short: isVi ? "Cơm niêu" : "Rice"
        },
        dish2: {
          title: isVi ? "Canh chua cá lóc" : "Sour Fish Soup Bowl",
          total: 120000,
          shareWithLan: 40000,
          descOn: isVi ? "3 người cùng ăn · 40.000đ/người" : "3 sharing · 40.000 VND each",
          descOff: isVi ? "2 người ăn · Chạm để tham gia" : "2 sharing · Tap to join",
          short: isVi ? "Canh" : "Soup"
        },
        drink: {
          title: isVi ? "Trà đào · Tổng bàn 3 ly" : "Peach Tea · 3 cups total",
          unitPrice: 20000,
          unitLabel: isVi ? "ly" : "cup",
          unitPriceText: isVi ? "20.000đ / ly" : "20.000 VND / cup",
          short: isVi ? "trà" : "tea"
        }
      }
    ];

    const rankedVenues = rawVenues
      .map((v) => {
        let penalty = 0;
        if (vetoes.has("no-soup") && v.isSoup) penalty += 35;
        if (vetoes.has("budget-100k") && v.over100) penalty += 35;
        if (vetoes.has("near") && v.id === "bbq") penalty += 15;
        const liked = likes.has(v.id);
        const score = Math.max(10, v.base + (liked ? 20 : 0) - penalty);
        return { ...v, score, liked, penalized: penalty > 0 };
      })
      .sort((a, b) => b.score - a.score);

    const topVenue = rankedVenues[0];
    const chosenVenue =
      (state.hostPickedVenueId && rankedVenues.find((v) => v.id === state.hostPickedVenueId)) || topVenue;
    const isHostOverride = Boolean(state.hostPickedVenueId && chosenVenue.id !== topVenue.id);

    const dish1Share = state.claimedDish1 ? chosenVenue.dish1.shareWithLan : 0;
    const dish2Share = state.claimedDish2 ? chosenVenue.dish2.shareWithLan : 0;
    const drinkCost = state.drinkQty * chosenVenue.drink.unitPrice;
    const totalVnd = dish1Share + dish2Share + drinkCost;
    const othersCountDrink = 1;
    const totalClaimedDrink = othersCountDrink + state.drinkQty;
    const missingDrinks = Math.max(0, 3 - totalClaimedDrink);
    const tableGrandTotal = chosenVenue.dish1.total + chosenVenue.dish2.total + 3 * chosenVenue.drink.unitPrice;

    const t = isVi
      ? {
          room: "Nhóm Ăn · 4 Người",
          roleMember: "Lan · Thành viên",
          roleHost: "Minh · Host",
          tabs: ["1. Chọn quán", "2. Chạm món", "3. VietQR"],
          vetoes: [
            { id: "no-soup", label: "Không đồ nước", kind: "veto" },
            { id: "budget-100k", label: "≤ 100.000đ", kind: "pref" },
            { id: "near", label: "Gần nhất", kind: "pref" }
          ],
          cooldownTag: "Mới ăn 2 ngày trước",
          winnerBadge: "Gợi ý #1",
          penalizedTag: "Né",
          hostBadge: "Host chọn",
          pickHintHost: "Chạm bất kỳ quán nào để chọn theo ý nhóm",
          overrideBanner: "Đang chọn khác gợi ý #1 · Cả phòng sẽ thấy rõ",
          pickCtaMember: `Tiếp tục: ${chosenVenue.name} →`,
          pickCtaHost: `Chốt ${chosenVenue.name} →`,
          likeLabel: "+20",
          venueLabel: chosenVenue.name,
          drinkGuard: `Đã nhận ${totalClaimedDrink}/3 ${chosenVenue.drink.unitLabel} · bạn ${state.drinkQty} ${chosenVenue.drink.unitLabel}`,
          yourShare: "Phần của bạn",
          viewQrCta: "Xem VietQR →",
          hostMissingWarn: `Còn ${missingDrinks} ${chosenVenue.drink.unitLabel} chưa ai nhận`,
          hostFillLockCta: "Nhận nốt & Khóa →",
          hostReadyOk: "Đủ 3/3 phần · Sẵn sàng khóa",
          hostLockCta: "Khóa bill & Thu tiền →",
          receiptZero: "Chưa chọn món nào ở Bước 2",
          qrNote: "Đã gồm chia đều phí & VAT · Không lệch đồng lẻ",
          bankLine: "MB Bank · PHAN PHUC DAT",
          memoLine: `ND: DINESYNC ${chosenVenue.id.toUpperCase()}`,
          btnPaid: "Tôi đã chuyển khoản ✓",
          btnPaidDone: "Đã báo chuyển · Chờ Host xác nhận",
          hostHead: `${chosenVenue.name} · ${formatVnd(tableGrandTotal, lang)}`,
          hostSub: state.hostConfirmed ? "Đã thu 3/3 người · Đủ điều kiện đóng" : "Đã thu 2/3 người · Chờ xác nhận 1",
          hostCollected: "Đã xác nhận ✓",
          hostIncluded: "Đã tính phần Host",
          hostWaiting: state.paidByMember ? "Lan vừa báo chuyển" : "Chờ xác nhận",
          btnConfirmHost: "Xác nhận đã nhận",
          btnConfirmedHost: "Đã thu của Lan ✓",
          hostCloseHint: "Nếu cần sửa bill sau khi chốt, phần đã trả được giữ nguyên để chỉ bù chênh lệch.",
          hintCompact: "Chạm thử các nút trên màn hình hoặc bấm biểu tượng ⓘ để xem hướng dẫn",
          helpHoverTip: "Xem hướng dẫn bước này cho cả Thành viên & Host",
          roleBadgeMember: "Thành viên",
          roleBadgeHost: "Host",
          stepSummaries: [
            {
              member: "Gạt món né hoặc bấm ♥ (+20đ) đẩy quán bạn thích.",
              host: "Xem điểm gợi ý 60s — chạm bất kỳ quán nào để chốt.",
              tip: "Điểm giúp chốt nhanh 60s nhưng không ép buộc. Thành viên bấm ♥ (+20đ) để kéo quán mình thích lên; còn Host có thể chạm thẳng bất kỳ quán nào (kể cả không đứng #1) khi quán top đông hoặc đóng cửa."
            },
            {
              member: `Đang ở ${chosenVenue.name}: chạm món bạn ăn hoặc chỉnh +/−.`,
              host: `Kiểm món tại ${chosenVenue.name} — chặn khóa nếu còn thiếu lon.`,
              tip: "Món chung chạm 1 lần để tự động chia theo số người tham gia; đồ uống có bộ đếm + / − khóa đúng tổng số phần trên hóa đơn. Host không thể khóa nếu còn phần chưa ai nhận."
            },
            {
              member: `Quét VietQR ${chosenVenue.name} đúng từng đồng rồi báo đã chuyển.`,
              host: `Đối chiếu tiền về cho ${chosenVenue.name} và xác nhận 1 chạm.`,
              tip: "Thành viên quét mã VietQR trên nền trắng sạch và bấm báo chuyển; Host đối chiếu sao kê rồi xác nhận từng người trước khi đóng phòng."
            }
          ],
          helpDrawer: [
            {
              title: "Bước 1 · Chọn quán linh hoạt",
              what: "Lọc nhanh quán ăn trong 60s bằng thẻ loại trừ và tránh lặp quán mới ăn 3 ngày gần nhất.",
              member: "Bấm thẻ Veto (Không đồ nước, ≤ 100.000đ / người) hoặc chạm ♥ (+20đ) để ủng hộ quán bạn thích.",
              host: "Dùng điểm #1 làm gợi ý, hoặc chạm trực tiếp bất kỳ quán nào bên dưới để chọn theo ý nhóm."
            },
            {
              title: "Bước 2 · Tự chạm món trên bàn",
              what: "Mỗi người tự nhận đúng món mình dùng thay vì để 1 người ôm bill nhập tay.",
              member: "Chạm thẻ món chung để vào/ra nhóm chia; bấm + / − để chọn đúng số ly/lon bạn uống.",
              host: "Theo dõi số lượng đủ 3/3 trước khi khóa, hoặc bấm \"Nhận nốt & Khóa\" nếu còn phần lẻ."
            },
            {
              title: "Bước 3 · Thanh toán & Đối soát VietQR",
              what: "Sinh mã VietQR khớp chính xác khoản vừa chạm và xác nhận hai chiều minh bạch.",
              member: "Quét VietQR điền sẵn số tiền trên nền trắng rồi bấm \"Tôi đã chuyển khoản ✓\".",
              host: "Theo dõi ai đã chuyển và bấm \"Xác nhận đã nhận\" khi tiền đã vào tài khoản."
            }
          ],
          helpClose: "Đã hiểu",
          guideEyebrow: "Bối cảnh thực tế tương ứng",
          guides: [
            {
              title: "11:15 · Nhóm chat văn phòng",
              subtitle: "Gợi ý nhanh trong 60 giây — Host vẫn giữ quyền quyết định cuối",
              body: "Chấm điểm giúp nhóm thoát khỏi cảnh 40 tin nhắn 'sao cũng được'. Nhưng nếu quán top hết bàn hoặc bạn thích quán khác, thành viên có thể bấm ♥ (+20đ) còn Host chạm thẳng quán muốn đi mà không bị khóa cứng vào #1.",
              tryPrompt: "Ở vai Thành viên, bấm ♥ +20 ở Nướng Bò để đẩy lên #1; hoặc đổi sang Host Minh rồi chạm thẳng Cơm Niêu Gia Đình để thử chọn quán ngoài #1."
            },
            {
              title: "19:45 · Giữa bàn ăn một tay rảnh",
              subtitle: `Thực đơn tự cập nhật theo quán bạn vừa chốt ở Bước 1 (${chosenVenue.name})`,
              body: "Chọn quán nào ở Bước 1, Bước 2 mở đúng món của quán đó. Món chia chung chạm 1 lần để vào/ra; đồ uống khóa trần đúng số lượng trên hóa đơn để Host không bị gánh phần thừa.",
              tryPrompt: "Thử chạm tắt bớt 1 món hoặc tăng đồ uống — sang vai Host Minh để xem cảnh báo chống khóa thiếu món."
            },
            {
              title: "20:50 · Bãi giữ xe cuối buổi",
              subtitle: "Quét VietQR điền sẵn số tiền — đối soát hai chiều gọn nhẹ",
              body: "Tổng tiền vừa chạm chuyển thẳng sang mã VietQR cá nhân trên nền trắng sạch, giữ trọn số liệu theo đúng quán đang chọn. Đổi vai giữa Lan và Minh để xem trọn hai đầu quy trình.",
              tryPrompt: "Bấm ⓘ ở góc trên hoặc dưới dòng vai trò bất kỳ lúc nào để xem nhanh giải thích cho từng bên."
            }
          ]
        }
      : {
          room: "Meal Room · 4 Guests",
          roleMember: "Lan · Member",
          roleHost: "Minh · Host",
          tabs: ["1. Pick 60s", "2. Tap Dish", "3. VietQR"],
          vetoes: [
            { id: "no-soup", label: "No soup", kind: "veto" },
            { id: "budget-100k", label: "≤ 100.000 VND", kind: "pref" },
            { id: "near", label: "Closest", kind: "pref" }
          ],
          cooldownTag: "Eaten 2 days ago",
          winnerBadge: "Top #1",
          penalizedTag: "Skipped",
          hostBadge: "Host picked",
          pickHintHost: "Tap any spot below to override the top suggestion",
          overrideBanner: "Custom pick outside #1 · Room sees this clearly",
          pickCtaMember: `Continue: ${chosenVenue.name} →`,
          pickCtaHost: `Lock ${chosenVenue.name} →`,
          likeLabel: "+20",
          venueLabel: chosenVenue.name,
          drinkGuard: `Claimed ${totalClaimedDrink}/3 ${chosenVenue.drink.unitLabel}s · yours: ${state.drinkQty}`,
          yourShare: "Your share",
          viewQrCta: "Open VietQR →",
          hostMissingWarn: `${missingDrinks} ${chosenVenue.drink.unitLabel} unclaimed on bill`,
          hostFillLockCta: "Cover & Lock →",
          hostReadyOk: "3/3 claimed · Ready to lock",
          hostLockCta: "Lock & Collect →",
          receiptZero: "No items selected in Step 2",
          qrNote: "VAT & fees split proportionally · 0 VND drift",
          bankLine: "MB Bank · PHAN PHUC DAT",
          memoLine: `MEMO: DINESYNC ${chosenVenue.id.toUpperCase()}`,
          btnPaid: "I've sent transfer ✓",
          btnPaidDone: "Marked Paid · Waiting for Host",
          hostHead: `${chosenVenue.name} · ${formatVnd(tableGrandTotal, lang)}`,
          hostSub: state.hostConfirmed ? "3/3 confirmed · Ready to close room" : "2/3 settled · 1 awaiting confirmation",
          hostCollected: "Confirmed ✓",
          hostIncluded: "Host share",
          hostWaiting: state.paidByMember ? "Lan marked paid" : "Awaiting confirmation",
          btnConfirmHost: "Confirm Received",
          btnConfirmedHost: "Lan Confirmed ✓",
          hostCloseHint: "Unlocking an item later keeps prior transfers intact and only shows the difference.",
          hintCompact: "Tap any control inside the phone or hover/tap ⓘ for Member & Host guidance",
          helpHoverTip: "Open Member & Host guide for this step",
          roleBadgeMember: "Member",
          roleBadgeHost: "Host",
          stepSummaries: [
            {
              member: "Filter dislikes or tap ♥ (+20) to boost a venue.",
              host: "Use #1 score as a guide, or tap ANY venue to override.",
              tip: "Scoring resolves tie-breaks in 60s without locking anyone in. Members tap ♥ (+20) to boost favorites; Host can tap any venue row (even #2 or #3) to override."
            },
            {
              member: `At ${chosenVenue.name}: tap shared dishes or +/− drinks.`,
              host: `Review ${chosenVenue.name} table — blocks lock if drinks unclaimed.`,
              tip: "Shared dishes toggle with one tap; drinks use + / − capped at the receipt total. Host gets an alert if a drink slot is still unclaimed before locking."
            },
            {
              member: `Scan pure-white VietQR for ${chosenVenue.name} and report paid.`,
              host: `Verify incoming transfers for ${chosenVenue.name} in 1 tap.`,
              tip: "Members pay exact VND via pre-filled VietQR and self-report; Host checks their bank feed and confirms each guest before closing."
            }
          ],
          helpDrawer: [
            {
              title: "Step 1 · Flexible 60s Picker",
              what: "Eliminate mismatches fast while remembering where the group ate recently.",
              member: "Tap veto filters or ♥ (+20) on any spot you want to rank higher.",
              host: "Follow #1 or click any candidate row directly to pick an alternative spot."
            },
            {
              title: "Step 2 · Interactive Table Claim",
              what: "Guests claim their own shared bowls and drinks instead of dumping typing on the host.",
              member: "Tap shared dishes to split evenly; use + / − for exact drinks consumed.",
              host: "Check 3/3 drink coverage or tap \"Cover & Lock\" to settle unclaimed slots."
            },
            {
              title: "Step 3 · VietQR & Reconciliation",
              what: "Live share carries straight into a scannable white-backed VietQR frame.",
              member: "Scan the pre-filled QR and tap \"I've sent transfer ✓\".",
              host: "Review incoming reports and tap \"Confirm Received\" per teammate."
            }
          ],
          helpClose: "Got it",
          guideEyebrow: "Real-world scene behind this screen",
          guides: [
            {
              title: "11:15 · Office Group Chat",
              subtitle: "60s score breaks ties — Host can still pick any venue",
              body: "Scoring stops endless 'whatever works' loops, yet real groups stay flexible: Members can upvote with ♥ (+20) while Host can override #1 directly if the top spot is packed.",
              tryPrompt: "As Member Lan, tap ♥ +20 on BBQ Beef to push it #1; or switch to Host Minh and tap Claypot Rice directly to override."
            },
            {
              title: "19:45 · At the Chosen Table",
              subtitle: `Dish list updates dynamically from your Step 1 venue (${chosenVenue.name})`,
              body: "Whichever venue is chosen in Step 1 populates its matching table menu here. Shared plates split on 1 tap while drink counters prevent double or missing claims.",
              tryPrompt: "Toggle a dish or switch to Host Minh to test the unclaimed-drink lock guard."
            },
            {
              title: "20:50 · Outside the Restaurant",
              subtitle: "Pre-filled VietQR — clear two-way settlement",
              body: "Your live total feeds straight into a white-backed VietQR slip tied to the chosen venue. Switch roles above to compare Lan's slip and Minh's checklist.",
              tryPrompt: "Hover or tap any ⓘ icon at any time for a concise explanation of both roles."
            }
          ]
        };

    const parts = [];
    if (state.claimedDish1) parts.push(`${chosenVenue.dish1.short} ${formatVnd(chosenVenue.dish1.shareWithLan, lang)}`);
    if (state.claimedDish2) parts.push(`${chosenVenue.dish2.short} ${formatVnd(chosenVenue.dish2.shareWithLan, lang)}`);
    if (state.drinkQty > 0) parts.push(`${state.drinkQty} ${chosenVenue.drink.short} ${formatVnd(drinkCost, lang)}`);
    const slipSummary = parts.length ? parts.join(" · ") : t.receiptZero;

    const currentRoleSummary = t.stepSummaries[state.step] || t.stepSummaries[0];
    const roleStripHtml = `
      <div class="phone-role-strip ${state.role === "host" ? "is-host" : ""}">
        <span class="phone-role-badge">${state.role === "host" ? t.roleBadgeHost : t.roleBadgeMember}</span>
        <span class="phone-role-line">${state.role === "host" ? currentRoleSummary.host : currentRoleSummary.member}</span>
        <div class="phone-tip-hover">
          <button type="button" class="phone-tip-btn ${state.openTipId === "step-tip" ? "is-active" : ""}" data-ds-tip="step-tip" aria-expanded="${state.openTipId === "step-tip"}" aria-label="Explain this step">i</button>
          <div class="ds-tip-bubble ${state.openTipId === "step-tip" ? "is-open" : ""}" role="tooltip">
            <p>${currentRoleSummary.tip}</p>
          </div>
        </div>
      </div>`;

    let screenHtml = "";
    if (state.helpOpen) {
      const hInfo = t.helpDrawer[state.step] || t.helpDrawer[0];
      screenHtml = `
        <div class="phone-screen-body">
          <div class="phone-help-drawer">
            <div class="phone-help-head">
              <strong>${hInfo.title}</strong>
            </div>
            <p class="phone-help-what">${hInfo.what}</p>
            <div class="phone-help-roles">
              <div class="phone-help-role">
                <span>${t.roleMember}</span>
                <p>${hInfo.member}</p>
              </div>
              <div class="phone-help-role is-host">
                <span>${t.roleHost}</span>
                <p>${hInfo.host}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="phone-bottom-bar is-single">
          <button type="button" class="phone-cta-btn" data-ds-help="close">${t.helpClose}</button>
        </div>`;
    } else if (state.step === 0) {
      const chipsHtml = t.vetoes
        .map((v) => {
          const active = vetoes.has(v.id);
          return `<button type="button" class="phone-veto-chip is-${v.kind || "veto"} ${active ? "is-active" : ""}" data-ds-veto="${v.id}" aria-pressed="${active}">${v.label}</button>`;
        })
        .join("");

      const venuesHtml = rankedVenues
        .map((v, idx) => {
          const isSelectedVenue = v.id === chosenVenue.id;
          const statusBadge = isHostOverride && isSelectedVenue
            ? `<span class="phone-tag is-host">${t.hostBadge}</span>`
            : v.penalized
              ? `<span class="phone-tag is-muted">${t.penalizedTag}</span>`
              : idx === 0
                ? `<span class="phone-tag is-good">${t.winnerBadge}</span>`
                : "";
          const cooldownPill = v.cooldown && !v.penalized
            ? `<span class="phone-tag is-warn">${t.cooldownTag}</span>`
            : "";

          const rowCls = [
            "phone-venue-row",
            isSelectedVenue ? (isHostOverride ? "is-host-picked" : "is-top") : "",
            v.penalized && !isSelectedVenue ? "is-penalized" : ""
          ]
            .filter(Boolean)
            .join(" ");

          if (state.role === "host") {
            return `
              <button type="button" class="${rowCls} phone-venue-btn" data-ds-pick-venue="${v.id}" aria-pressed="${isSelectedVenue}">
                <span class="phone-venue-top">
                  <strong class="phone-venue-title">${idx + 1}. ${v.name}</strong>
                  <span class="phone-venue-meta">
                    ${statusBadge}
                    <span class="phone-score">${v.score}</span>
                  </span>
                </span>
                <span class="phone-venue-sub">
                  <span class="phone-venue-sub-left">
                    <span class="phone-venue-dist">${v.distance}</span>
                    <span class="phone-price-pill">${v.pricePerPerson}</span>
                  </span>
                  ${cooldownPill}
                </span>
              </button>`;
          }

          return `
            <div class="${rowCls}">
              <div class="phone-venue-top">
                <strong class="phone-venue-title">${idx + 1}. ${v.name}</strong>
                <div class="phone-venue-meta">
                  ${statusBadge}
                  <span class="phone-score">${v.score}</span>
                </div>
              </div>
              <div class="phone-venue-sub">
                <div class="phone-venue-sub-left">
                  <span class="phone-venue-dist">${v.distance}</span>
                  <span class="phone-price-pill">${v.pricePerPerson}</span>
                </div>
                <div class="phone-venue-meta">
                  ${cooldownPill}
                  <button type="button" class="phone-like-btn ${v.liked ? "is-liked" : ""}" data-ds-like="${v.id}" aria-pressed="${v.liked}">♥ ${t.likeLabel}</button>
                </div>
              </div>
            </div>`;
        })
        .join("");

      screenHtml = `
        <div class="phone-screen-body">
          ${roleStripHtml}
          <div class="phone-veto-row" role="group" aria-label="Quick filters">${chipsHtml}</div>
          <div class="phone-venue-list">${venuesHtml}</div>
          ${
            state.role === "host"
              ? `<p class="phone-subcopy phone-subcopy--tight">${isHostOverride ? t.overrideBanner : t.pickHintHost}</p>`
              : ""
          }
        </div>
        <div class="phone-bottom-bar is-single">
          <button type="button" class="phone-cta-btn" data-ds-step="1">${state.role === "host" ? t.pickCtaHost : t.pickCtaMember}</button>
        </div>`;
    } else if (state.step === 1) {
      const bottomBarHtml =
        state.role === "host"
          ? missingDrinks > 0
            ? `
              <div class="phone-bottom-bar">
                <div class="phone-total-readout">
                  <small class="is-warn-txt">${t.hostMissingWarn}</small>
                  <strong>${formatVnd(totalVnd, lang)}</strong>
                </div>
                <button type="button" class="phone-cta-btn is-warn" data-ds-action="host-fill-lock">${t.hostFillLockCta}</button>
              </div>`
            : `
              <div class="phone-bottom-bar">
                <div class="phone-total-readout">
                  <small>${t.hostReadyOk}</small>
                  <strong>${formatVnd(totalVnd, lang)}</strong>
                </div>
                <button type="button" class="phone-cta-btn" data-ds-step="2">${t.hostLockCta}</button>
              </div>`
          : `
            <div class="phone-bottom-bar">
              <div class="phone-total-readout">
                <small>${t.yourShare}</small>
                <strong>${formatVnd(totalVnd, lang)}</strong>
              </div>
              <button type="button" class="phone-cta-btn" data-ds-step="2">${t.viewQrCta}</button>
            </div>`;

      screenHtml = `
        <div class="phone-screen-body">
          ${roleStripHtml}
          <div class="phone-venue-pill-bar">
            <span>${t.venueLabel}</span>
            ${isHostOverride ? `<span class="phone-tag is-host">${t.hostBadge}</span>` : ""}
          </div>
          <button type="button" class="phone-dish-card ${state.claimedDish1 ? "is-selected" : ""}" data-ds-toggle="dish1" aria-pressed="${state.claimedDish1}">
            <span class="phone-check" aria-hidden="true">${state.claimedDish1 ? "✓" : ""}</span>
            <span class="phone-dish-info">
              <strong>${chosenVenue.dish1.title}</strong>
              <small>${state.claimedDish1 ? chosenVenue.dish1.descOn : chosenVenue.dish1.descOff}</small>
            </span>
            <span class="phone-dish-price">${formatVnd(chosenVenue.dish1.total, lang)}</span>
          </button>

          <button type="button" class="phone-dish-card ${state.claimedDish2 ? "is-selected" : ""}" data-ds-toggle="dish2" aria-pressed="${state.claimedDish2}">
            <span class="phone-check" aria-hidden="true">${state.claimedDish2 ? "✓" : ""}</span>
            <span class="phone-dish-info">
              <strong>${chosenVenue.dish2.title}</strong>
              <small>${state.claimedDish2 ? chosenVenue.dish2.descOn : chosenVenue.dish2.descOff}</small>
            </span>
            <span class="phone-dish-price">${formatVnd(chosenVenue.dish2.total, lang)}</span>
          </button>

          <div class="phone-dish-card is-counter">
            <div class="phone-dish-info">
              <strong>${chosenVenue.drink.title}</strong>
              <div class="phone-drink-meta">
                <span class="phone-price-pill is-subtle">${chosenVenue.drink.unitPriceText}</span>
                <small>${t.drinkGuard}</small>
              </div>
            </div>
            <div class="phone-stepper" role="group" aria-label="${chosenVenue.drink.title}">
              <button type="button" class="phone-step-op" data-ds-beer="-1" ${state.drinkQty <= 0 ? "disabled" : ""} aria-label="Decrease">−</button>
              <span class="phone-step-val">${state.drinkQty}</span>
              <button type="button" class="phone-step-op" data-ds-beer="1" ${state.drinkQty >= 2 ? "disabled" : ""} aria-label="Increase">+</button>
            </div>
          </div>
        </div>
        ${bottomBarHtml}`;
    } else if (state.role === "host") {
      const remaining = Math.max(0, tableGrandTotal - totalVnd);
      const tuanAmount = Math.round((remaining * 0.42) / 1000) * 1000;
      const minhAmount = Math.max(0, remaining - tuanAmount);
      const hostRows = [
        { name: isVi ? "Minh (Host)" : "Minh (Host)", amount: minhAmount, status: t.hostIncluded, tone: "good" },
        { name: isVi ? "Tuấn" : "Tuan", amount: tuanAmount, status: t.hostCollected, tone: "good" },
        {
          name: isVi ? "Lan (Thành viên)" : "Lan (Member)",
          amount: totalVnd,
          status: state.hostConfirmed ? t.hostCollected : t.hostWaiting,
          tone: state.hostConfirmed ? "good" : state.paidByMember ? "warn" : "neutral"
        }
      ];
      screenHtml = `
        <div class="phone-screen-body">
          ${roleStripHtml}
          <div class="phone-host-banner">
            <strong>${t.hostHead}</strong>
            <small>${t.hostSub}</small>
          </div>
          <div class="phone-host-list">
            ${hostRows
              .map(
                (r) => `
              <div class="phone-host-row">
                <div>
                  <strong>${r.name}</strong>
                  <span class="phone-host-status is-${r.tone}">${r.status}</span>
                </div>
                <span class="phone-dish-price">${formatVnd(r.amount, lang)}</span>
              </div>`
              )
              .join("")}
          </div>
          <p class="phone-subcopy phone-subcopy--tight">${t.hostCloseHint}</p>
        </div>
        <div class="phone-bottom-bar is-single">
          <button type="button" class="phone-cta-btn ${state.hostConfirmed ? "is-done" : ""}" data-ds-action="toggle-confirm">
            ${state.hostConfirmed ? t.btnConfirmedHost : t.btnConfirmHost}
          </button>
        </div>`;
    } else {
      screenHtml = `
        <div class="phone-screen-body">
          ${roleStripHtml}
          <div class="phone-slip-head">
            <small>${chosenVenue.name} · ${slipSummary}</small>
            <strong>${formatVnd(totalVnd, lang)}</strong>
            <span>${t.qrNote}</span>
          </div>
          <div class="phone-qr-card">
            ${renderVietQrSvg()}
            <div class="phone-qr-meta">
              <strong>${t.bankLine}</strong>
              <span>${t.memoLine}</span>
            </div>
          </div>
        </div>
        <div class="phone-bottom-bar is-single">
          <button type="button" class="phone-cta-btn ${state.paidByMember ? "is-done" : ""}" data-ds-action="toggle-paid" aria-pressed="${state.paidByMember}">
            ${state.paidByMember ? t.btnPaidDone : t.btnPaid}
          </button>
        </div>`;
    }

    const tabsHtml = t.tabs
      .map(
        (label, idx) => `
        <button type="button" class="phone-tab-btn ${state.step === idx ? "is-active" : ""}" data-ds-step="${idx}" aria-pressed="${state.step === idx}">
          ${label}
        </button>`
      )
      .join("");

    const pendingDot =
      state.paidByMember && !state.hostConfirmed
        ? '<span class="phone-role-dot" aria-hidden="true"></span>'
        : "";

    const roleSwitchHtml = `
      <div class="phone-role-switch" role="group" aria-label="Switch perspective">
        <button type="button" class="phone-role-btn ${state.role === "member" ? "is-active" : ""}" data-ds-role="member" aria-pressed="${state.role === "member"}">${t.roleMember}</button>
        <button type="button" class="phone-role-btn ${state.role === "host" ? "is-active" : ""}" data-ds-role="host" aria-pressed="${state.role === "host"}">${t.roleHost}${pendingDot}</button>
      </div>`;

    const phoneMarkup = `
      <div class="phone-frame">
        <div class="phone-notch" aria-hidden="true"><span></span></div>
        <div class="phone-topbar">
          <span class="phone-room-name">${t.room}</span>
          <div class="phone-topbar-right">
            <span class="phone-live-dot">${formatVnd(totalVnd, lang)}</span>
            <div class="phone-tip-hover">
              <button type="button" class="phone-help-btn ${state.helpOpen ? "is-active" : ""}" data-ds-help="toggle" aria-expanded="${state.helpOpen}" aria-label="Help guide">i</button>
              <div class="ds-tip-bubble ds-tip-bubble--right" role="tooltip">
                <p>${t.helpHoverTip}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="phone-tabs" role="tablist" aria-label="DineSync mobile steps">${tabsHtml}</div>
        <div class="phone-screen">${screenHtml}</div>
      </div>`;

    if (compact) {
      return `
        <div class="phone-stage__canvas">
          ${roleSwitchHtml}
          ${phoneMarkup}
          <p class="phone-hint">${t.hintCompact}</p>
        </div>`;
    }

    const activeGuide = t.guides[state.step] || t.guides[0];
    return `
      <div class="product-showcase__grid">
        <div class="product-showcase__phone-col">
          ${roleSwitchHtml}
          ${phoneMarkup}
        </div>
        <aside class="phone-guide">
          <span class="phone-guide__eyebrow">${t.guideEyebrow}</span>
          <div class="phone-guide__pills" role="group" aria-label="Walkthrough steps">
            ${t.tabs
              .map(
                (label, idx) => `
              <button type="button" class="stage-step-btn ${state.step === idx ? "is-active" : ""}" data-ds-step="${idx}" aria-pressed="${state.step === idx}">
                ${label}
              </button>`
              )
              .join("")}
          </div>
          <h3>${activeGuide.title}</h3>
          <p class="phone-guide__sub">${activeGuide.subtitle}</p>
          <p class="phone-guide__body">${activeGuide.body}</p>
          <div class="phone-guide__try">
            <strong>${isVi ? "Thử chạm ngay" : "Try it live"}</strong>
            <p>${activeGuide.tryPrompt}</p>
          </div>
        </aside>
      </div>`;
  }

  function renderDineSyncWrapper(lang, options) {
    const opts = options || {};
    const compact = Boolean(opts.compact);
    const initialStep = typeof opts.step === "number" ? opts.step : compact ? 1 : 0;
    const state = createDefaultPhoneState(initialStep);
    const cls = compact ? "phone-stage is-compact" : "product-showcase";
    return `<section class="${cls}" data-ds-phone="1" data-ds-compact="${compact ? "1" : "0"}" data-ds-init-step="${initialStep}">${renderDineSyncInner(lang, state, compact)}</section>`;
  }

  const DIAGRAMS = {
    "his-rollback": {
      en: {
        caption: "Interactive Flow · 4-Department Reverse Workflow",
        legend: [
          { color: "var(--good)", label: "normal / ready" },
          { color: "var(--bad)", label: "unclear notice (current)" },
          { color: "var(--svg-violet-stroke)", label: "reverse guidance (idea)" }
        ],
        steps: [
          {
            label: "1. Forward Flow",
            note: "Across Reception → OPD/IPD → Billing, each department checks and locks its part (Doctor → Pharmacy → Finance → BHYT) to keep stock, cash, and insurance records aligned.",
            hud: [
              { label: "DIRECTION", value: "Forward", level: "good" },
              { label: "LAST STEP", value: "BHYT Confirmed", level: "neutral" },
              { label: "RECORDS", value: "All Aligned", level: "good" },
              { label: "EDIT RX", value: "Needs Unwind", level: "warn" }
            ]
          },
          {
            label: "2. Go-Live Context",
            note: "When returning medication, the current screen only gives a generic notice while details sit in technical logs. That makes it hard to tell workflow order apart from a technical issue.",
            hud: [
              { label: "SCREEN", value: "Generic Notice", level: "bad" },
              { label: "DETAILS", value: "In Tech Log", level: "warn" },
              { label: "HABIT", value: "Legacy HIS", level: "warn" },
              { label: "CLARITY", value: "Needs Context", level: "bad" }
            ]
          },
          {
            label: "3. Suggested UI",
            note: "Simple idea (no code built): show a plain-language sentence naming which department still holds the step and list the 4 reverse steps in order — clearly separated from technical issues.",
            hud: [
              { label: "NOTICE", value: "Workflow Step", level: "warn" },
              { label: "WAITING ON", value: "Step 1 · BHYT", level: "warn" },
              { label: "APPROACH", value: "Plain Wording", level: "good" },
              { label: "GOAL", value: "Clear Handoff", level: "good" }
            ]
          },
          {
            label: "4. Ready to Edit",
            note: "Once BHYT → Finance → Pharmacy finish their reverse steps in order, Step 4 opens for the Doctor to enter the new prescription while stock, cash, and BHYT remain aligned.",
            hud: [
              { label: "STEPS 1–3", value: "Cleared ✓", level: "good" },
              { label: "DOCTOR RX", value: "Unlocked ✓", level: "good" },
              { label: "NEXT", value: "New Rx Sent", level: "good" },
              { label: "RECORDS", value: "Consistent", level: "good" }
            ]
          }
        ]
      },
      vi: {
        caption: "Sơ đồ tương tác · Quy trình đi ngược 4 khoa",
        legend: [
          { color: "var(--good)", label: "bình thường / sẵn sàng" },
          { color: "var(--bad)", label: "thông báo chung (hiện tại)" },
          { color: "var(--svg-violet-stroke)", label: "gợi ý hướng dẫn (ý tưởng)" }
        ],
        steps: [
          {
            label: "1. Luồng xuôi",
            note: "Từ Tiếp nhận → Ngoại/Nội trú → Thanh toán, mỗi khoa xác nhận phần việc của mình (Bác sĩ → Dược → Tài chính → BHYT) để số liệu kho, sổ quỹ và bảo hiểm luôn khớp.",
            hud: [
              { label: "CHIỀU ĐI", value: "Luồng xuôi", level: "good" },
              { label: "CHỐT CUỐI", value: "Đã chốt BHYT", level: "neutral" },
              { label: "SỐ LIỆU", value: "Đang khớp", level: "good" },
              { label: "SỬA ĐƠN", value: "Cần mở chốt", level: "warn" }
            ]
          },
          {
            label: "2. Thực tế Go-Live",
            note: "Khi người bệnh trả hoặc đổi thuốc, màn hình hiện tại chỉ báo chung chung còn nguyên nhân nằm trong log kỹ thuật. Người dùng khó tự biết do quy trình hay do phần mềm.",
            hud: [
              { label: "MÀN HÌNH", value: "Báo chung chung", level: "bad" },
              { label: "CHI TIẾT", value: "Ở log kỹ thuật", level: "warn" },
              { label: "THÓI QUEN", value: "Quen HIS cũ", level: "warn" },
              { label: "HIỂU RÕ", value: "Còn lúng túng", level: "bad" }
            ]
          },
          {
            label: "3. Gợi ý giao diện",
            note: "Ý tưởng đơn giản (không xây code): hiện một câu tiếng Việt bình thường báo rõ khoa nào đang giữ chốt kèm 4 bước cần đi ngược — tách riêng với trục trặc kỹ thuật.",
            hud: [
              { label: "LOẠI BÁO", value: "Bước quy trình", level: "warn" },
              { label: "ĐANG CHỜ", value: "Bước 1 · BHYT", level: "warn" },
              { label: "CÁCH LÀM", value: "Gợi ý câu chữ", level: "good" },
              { label: "MỤC TIÊU", value: "Dễ phối hợp", level: "good" }
            ]
          },
          {
            label: "4. Mở khóa xong",
            note: "Khi BHYT → Tài chính → Dược hoàn tất lần lượt 3 bước đi ngược, đơn thuốc sẽ mở để bác sĩ nhập thuốc mới mà kho, quỹ và BHYT vẫn đồng bộ.",
            hud: [
              { label: "BƯỚC 1–3", value: "Hoàn tất ✓", level: "good" },
              { label: "ĐƠN THUỐC", value: "Đã mở khóa ✓", level: "good" },
              { label: "TIẾP THEO", value: "Kê đơn mới", level: "good" },
              { label: "SỐ LIỆU", value: "Đồng bộ", level: "good" }
            ]
          }
        ]
      },
      renderSvg(step, lang) {
        const isVi = lang === "vi";
        const s0 = step === 0;
        const s1 = step === 1;
        const s2 = step === 2;
        const s3 = step === 3;
        const t = isVi
          ? {
              spine: "Tiếp nhận → Ngoại trú / Nội trú → Thanh toán & Xác nhận BHYT",
              doc: "Bác sĩ",
              docSub: s3 ? "Bước 4 · Nhập mới" : "Kê / đổi đơn thuốc",
              pharm: "Dược",
              pharmSub: s2 ? "Bước 3 · Chờ #2" : s3 ? "Đã nhận lại ✓" : "Duyệt & cấp phát",
              fin: "Tài chính",
              finSub: s2 ? "Bước 2 · Chờ #1" : s3 ? "Đã hủy BL ✓" : "Thu & xuất biên lai",
              bhyt: "BHYT",
              bhytSub: s2 ? "Bước 1 · Đang giữ" : s3 ? "Đã hủy XN ✓" : "Xác nhận & chốt",
              badge0: "Chiều xuôi: Bác sĩ kê đơn → Dược cấp phát → Tài chính xuất biên lai → BHYT xác nhận",
              badge0Sub: "Giữ khớp số liệu giữa tồn kho Dược · sổ quỹ Tài chính · bảng kê BHYT",
              asisTitle: "MÀN HÌNH HIỆN TẠI",
              asisMsg: "Thông báo chung, chưa rõ khoa nào giữ chốt",
              reactPill: "Khó biết do quy trình hay phần mềm",
              logTitle: "LOG KỸ THUẬT",
              logLine1: "Chi tiết nằm phía sau hệ thống —",
              logLine2: "người dùng cuối khó tự tra cứu",
              tobeTitle: "GỢI Ý HIỂN THỊ TRÊN MÀN HÌNH",
              tobeTag: "BƯỚC QUY TRÌNH · KHÔNG PHẢI BUG",
              tobeDesc: "Đơn đang được BHYT xác nhận. Cần đi ngược đúng 4 bước:",
              chk1: "[1] BHYT hủy XN ●",
              chk2: "[2] Tài chính hủy BL ○",
              chk3: "[3] Dược nhập lại ○",
              chk4: "[4] Bác sĩ nhập mới ○",
              okTitle: "HOÀN TẤT 3 BƯỚC · SẴN SÀNG NHẬP THUỐC MỚI",
              okSub: "BHYT hủy XN ✓  →  Tài chính hủy BL ✓  →  Dược nhập kho ✓  →  Bác sĩ mở khóa ✓",
              okNote: "Kho dược, sổ quỹ và dữ liệu BHYT đều giữ khớp — đơn quay lại luồng xuôi."
            }
          : {
              spine: "Reception → Outpatient / Inpatient → Billing & BHYT Verification",
              doc: "Doctor",
              docSub: s3 ? "Step 4 · Enter new" : "Prescribe / Edit Rx",
              pharm: "Pharmacy",
              pharmSub: s2 ? "Step 3 · Wait #2" : s3 ? "Restocked ✓" : "Approve & Dispense",
              fin: "Finance",
              finSub: s2 ? "Step 2 · Wait #1" : s3 ? "Voided ✓" : "Payment & Receipt",
              bhyt: "BHYT",
              bhytSub: s2 ? "Step 1 · Holding" : s3 ? "Canceled ✓" : "Confirm & Finalize",
              badge0: "Forward flow: Doctor prescribes → Pharmacy dispenses → Finance receipts → BHYT confirms",
              badge0Sub: "Keeps Pharmacy stock · Finance cashbook · BHYT claims aligned",
              asisTitle: "CURRENT SCREEN",
              asisMsg: "Generic notice — unclear who holds the step",
              reactPill: "Hard to tell workflow vs. software issue",
              logTitle: "TECHNICAL LOG",
              logLine1: "Details stay behind the scenes —",
              logLine2: "frontline staff cannot easily read them",
              tobeTitle: "SUGGESTED ON-SCREEN MESSAGE",
              tobeTag: "WORKFLOW STEP · NOT A BUG",
              tobeDesc: "Prescription is confirmed by BHYT. Follow these 4 reverse steps:",
              chk1: "[1] BHYT cancel ●",
              chk2: "[2] Finance void ○",
              chk3: "[3] Pharm restock ○",
              chk4: "[4] Doc enter new ○",
              okTitle: "3 STEPS CLEARED · READY TO RE-PRESCRIBE",
              okSub: "BHYT canceled ✓  →  Finance voided ✓  →  Pharmacy restocked ✓  →  Doctor unlocked ✓",
              okNote: "Stock, cashbook, and BHYT records stay aligned as the Rx moves forward again."
            };

        const nodes = [
          {
            x: 34,
            title: t.doc,
            sub: t.docSub,
            fill: s1 ? "var(--warn-bg)" : s3 ? "var(--svg-green-top)" : "var(--svg-cream)",
            stroke: s1 ? "var(--bad)" : s3 ? "var(--good)" : "var(--ink)"
          },
          {
            x: 222,
            title: t.pharm,
            sub: t.pharmSub,
            fill: s3 ? "var(--svg-green-top)" : s2 ? "var(--svg-violet-top)" : "var(--svg-blue-soft)",
            stroke: s3 ? "var(--good)" : s2 ? "var(--svg-violet-stroke)" : "var(--svg-blue-stroke)"
          },
          {
            x: 410,
            title: t.fin,
            sub: t.finSub,
            fill: s3 ? "var(--svg-green-top)" : s2 ? "var(--svg-sand-top)" : "var(--svg-sand-top)",
            stroke: s3 ? "var(--good)" : s2 ? "var(--warn)" : "var(--edge)"
          },
          {
            x: 598,
            title: t.bhyt,
            sub: t.bhytSub,
            fill: s3 ? "var(--svg-green-top)" : s2 ? "var(--warn-bg)" : "var(--svg-violet-top)",
            stroke: s3 ? "var(--good)" : s2 ? "var(--bad)" : "var(--svg-violet-stroke)"
          }
        ];

        const arrowsHtml =
          s0 || s1
            ? `
              <path d="M182 104 L220 104" stroke="${s0 ? "var(--good)" : "var(--muted)"}" stroke-width="2.4" marker-end="url(#his-arr-fwd)"/>
              <path d="M370 104 L408 104" stroke="${s0 ? "var(--good)" : "var(--muted)"}" stroke-width="2.4" marker-end="url(#his-arr-fwd)"/>
              <path d="M558 104 L596 104" stroke="${s0 ? "var(--good)" : "var(--muted)"}" stroke-width="2.4" marker-end="url(#his-arr-fwd)"/>`
            : `
              <path d="M598 104 L560 104" stroke="${s3 ? "var(--good)" : "var(--svg-violet-stroke)"}" stroke-width="2.6" marker-end="url(#his-arr-rev)"/>
              <path d="M410 104 L372 104" stroke="${s3 ? "var(--good)" : "var(--svg-violet-stroke)"}" stroke-width="2.6" marker-end="url(#his-arr-rev)"/>
              <path d="M222 104 L184 104" stroke="${s3 ? "var(--good)" : "var(--svg-violet-stroke)"}" stroke-width="2.6" marker-end="url(#his-arr-rev)"/>`;

        const bottomPanel = s0
          ? `
            <g transform="translate(34,196)">
              <rect x="3" y="4" width="712" height="108" rx="12" fill="var(--svg-shadow)" opacity="0.14"/>
              <rect width="712" height="108" rx="12" fill="var(--svg-green-top)" stroke="var(--good)" stroke-width="1.8"/>
              <text x="24" y="42" class="svg-node-sm" fill="var(--ink)">${t.badge0}</text>
              <text x="24" y="72" class="svg-card-sub">${t.badge0Sub}</text>
            </g>`
          : s1
          ? `
            <g transform="translate(34,188)">
              <rect x="3" y="4" width="340" height="118" rx="12" fill="var(--svg-shadow)" opacity="0.14"/>
              <rect width="340" height="118" rx="12" fill="var(--warn-bg)" stroke="var(--bad)" stroke-width="1.8"/>
              <text x="18" y="30" class="svg-card-kicker" fill="var(--bad)">${t.asisTitle}</text>
              <text x="18" y="58" class="svg-node-sm" fill="var(--warn-ink)">${t.asisMsg}</text>
              <rect x="18" y="76" width="286" height="28" rx="14" fill="var(--svg-pill-bg)" stroke="var(--bad)" stroke-width="1.2"/>
              <text x="30" y="94" class="svg-pill-txt">${t.reactPill}</text>
            </g>
            <path d="M374 246 L408 246" stroke="var(--bad)" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#his-arr-bad)"/>
            <g transform="translate(410,188)">
              <rect x="3" y="4" width="336" height="118" rx="12" fill="var(--svg-shadow)" opacity="0.14"/>
              <rect width="336" height="118" rx="12" fill="var(--card-2)" stroke="var(--edge)" stroke-width="1.6" stroke-dasharray="5 3"/>
              <text x="18" y="30" class="svg-card-kicker" fill="var(--muted)">${t.logTitle}</text>
              <rect x="18" y="46" width="300" height="54" rx="10" fill="var(--paper-2)" stroke="var(--line-strong)" stroke-width="1.2"/>
              <text x="30" y="69" class="svg-node-sub" fill="var(--ink)">${t.logLine1}</text>
              <text x="30" y="88" class="svg-node-sub" fill="var(--ink)">${t.logLine2}</text>
            </g>`
          : s2
          ? `
            <g transform="translate(34,182)">
              <rect x="3" y="4" width="712" height="128" rx="12" fill="var(--svg-shadow)" opacity="0.15"/>
              <rect width="712" height="128" rx="12" fill="var(--svg-pill-bg)" stroke="var(--svg-violet-stroke)" stroke-width="2"/>
              <text x="20" y="29" class="svg-card-kicker" fill="var(--svg-violet-stroke)">${t.tobeTitle}</text>
              <rect x="444" y="13" width="248" height="24" rx="12" fill="var(--sand)" stroke="var(--warn)" stroke-width="1.2"/>
              <text x="568" y="29" text-anchor="middle" class="svg-node-sub">${t.tobeTag}</text>
              <text x="20" y="57" class="svg-node-sub">${t.tobeDesc}</text>
              <g transform="translate(20,72)">
                <rect width="162" height="38" rx="8" fill="var(--warn-bg)" stroke="var(--bad)" stroke-width="1.4"/>
                <text x="81" y="23" text-anchor="middle" class="svg-pill-txt">${t.chk1}</text>
                <rect x="172" y="0" width="162" height="38" rx="8" fill="var(--svg-sand-top)" stroke="var(--warn)" stroke-width="1.2"/>
                <text x="253" y="23" text-anchor="middle" class="svg-pill-txt">${t.chk2}</text>
                <rect x="344" y="0" width="162" height="38" rx="8" fill="var(--svg-violet-top)" stroke="var(--svg-violet-stroke)" stroke-width="1.2"/>
                <text x="425" y="23" text-anchor="middle" class="svg-pill-txt">${t.chk3}</text>
                <rect x="516" y="0" width="156" height="38" rx="8" fill="var(--card-2)" stroke="var(--line-strong)" stroke-width="1.2"/>
                <text x="594" y="23" text-anchor="middle" class="svg-pill-txt">${t.chk4}</text>
              </g>
            </g>`
          : `
            <g transform="translate(34,196)">
              <rect x="3" y="4" width="712" height="108" rx="12" fill="var(--svg-shadow)" opacity="0.14"/>
              <rect width="712" height="108" rx="12" fill="var(--svg-green-top)" stroke="var(--good)" stroke-width="2"/>
              <text x="24" y="34" class="svg-card-kicker" fill="var(--ink)">${t.okTitle}</text>
              <text x="24" y="63" class="svg-node-sm">${t.okSub}</text>
              <text x="24" y="88" class="svg-card-sub">${t.okNote}</text>
            </g>`;

        return `
          <svg class="stage-svg" viewBox="0 0 780 340" role="img" aria-label="Enterprise HIS 4-Department Reverse Workflow Diagram">
            <defs>
              <marker id="his-arr-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="${s0 ? "var(--good)" : "var(--muted)"}"/>
              </marker>
              <marker id="his-arr-rev" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="${s3 ? "var(--good)" : "var(--svg-violet-stroke)"}"/>
              </marker>
              <marker id="his-arr-bad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--bad)"/>
              </marker>
            </defs>
            <rect x="34" y="20" width="712" height="30" rx="15" fill="var(--paper-2)" stroke="var(--line-strong)" stroke-width="1.2"/>
            <text x="390" y="39" text-anchor="middle" class="svg-node-sub">${t.spine}</text>
            ${nodes
              .map(
                (n) => `
              <g transform="translate(${n.x},68)">
                <rect x="3" y="4" width="148" height="72" rx="10" fill="var(--svg-shadow)" opacity="0.14"/>
                <rect width="148" height="72" rx="10" fill="${n.fill}" stroke="${n.stroke}" stroke-width="1.8"/>
                <text x="74" y="32" text-anchor="middle" class="svg-node-title">${n.title}</text>
                <text x="74" y="54" text-anchor="middle" class="svg-node-sub">${n.sub}</text>
              </g>`
              )
              .join("")}
            ${arrowsHtml}
            ${s1 ? `<line x1="108" y1="140" x2="108" y2="184" stroke="var(--bad)" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#his-arr-bad)"/>` : ""}
            ${bottomPanel}
          </svg>`;
      }
    },
    "stage-1": {
      en: {
        caption: "Interactive Architecture · Redirect vs. S2S IPN",
        legend: [
          { color: "var(--good)", label: "authoritative IPN" },
          { color: "var(--warn)", label: "untrusted redirect" },
          { color: "var(--svg-violet-stroke)", label: "HMAC-SHA256 guard" }
        ],
        steps: [
          {
            label: "1. Redirect",
            note: "Browser Return URL only updates UI — network drops or tampered query params never touch the ledger.",
            hud: [
              { label: "CHANNEL", value: "Return URL", level: "warn" },
              { label: "TRUST", value: "Untrusted", level: "bad" },
              { label: "ORDER STATE", value: "PENDING", level: "neutral" },
              { label: "DB MUTATION", value: "Blocked", level: "good" }
            ]
          },
          {
            label: "2. S2S IPN",
            note: "Gateway calls Merchant server-to-server; canonical HMAC-SHA256 + timingSafeEqual + Idempotency key verify authenticity.",
            hud: [
              { label: "CHANNEL", value: "S2S IPN", level: "good" },
              { label: "SIGNATURE", value: "HMAC-256 ✓", level: "good" },
              { label: "REPLAY GUARD", value: "Idempotent", level: "good" },
              { label: "ORDER STATE", value: "VERIFYING", level: "neutral" }
            ]
          },
          {
            label: "3. Commit",
            note: "Verified callback atomically commits PENDING → SUCCESS in Order Ledger DB and finalizes reserved inventory.",
            hud: [
              { label: "CHANNEL", value: "S2S IPN", level: "good" },
              { label: "SIGNATURE", value: "Verified", level: "good" },
              { label: "ORDER STATE", value: "SUCCESS", level: "good" },
              { label: "INVENTORY", value: "Committed", level: "good" }
            ]
          }
        ]
      },
      vi: {
        caption: "Sơ đồ kiến trúc tương tác · Redirect vs. S2S IPN",
        legend: [
          { color: "var(--good)", label: "IPN máy chủ xác thực" },
          { color: "var(--warn)", label: "Redirect trình duyệt" },
          { color: "var(--svg-violet-stroke)", label: "Chốt chặn HMAC-SHA256" }
        ],
        steps: [
          {
            label: "1. Redirect",
            note: "Return URL trên trình duyệt chỉ đổi màn hình UI — rớt mạng hay sửa tham số URL không bao giờ ghi vào sổ cái.",
            hud: [
              { label: "KÊNH", value: "Return URL", level: "warn" },
              { label: "TIN CẬY", value: "Không tin cậy", level: "bad" },
              { label: "TRẠNG THÁI", value: "PENDING", level: "neutral" },
              { label: "GHI DB", value: "Bị chặn", level: "good" }
            ]
          },
          {
            label: "2. S2S IPN",
            note: "Gateway gọi ngầm trực tiếp sang Merchant; xác thực chuỗi chuẩn hóa HMAC-SHA256, timingSafeEqual và khóa Idempotency.",
            hud: [
              { label: "KÊNH", value: "S2S IPN", level: "good" },
              { label: "CHỮ KÝ", value: "HMAC-256 ✓", level: "good" },
              { label: "CHỐNG TRÙNG", value: "Idempotent", level: "good" },
              { label: "TRẠNG THÁI", value: "ĐANG XÁC THỰC", level: "neutral" }
            ]
          },
          {
            label: "3. Chốt đơn",
            note: "Callback hợp lệ chuyển trạng thái nguyên tử PENDING → SUCCESS trong Order DB và hoàn tất trừ kho đã giữ.",
            hud: [
              { label: "KÊNH", value: "S2S IPN", level: "good" },
              { label: "CHỮ KÝ", value: "Hợp lệ", level: "good" },
              { label: "TRẠNG THÁI", value: "SUCCESS", level: "good" },
              { label: "TỒN KHO", value: "Đã chốt", level: "good" }
            ]
          }
        ]
      },
      renderSvg(step, lang) {
        const s0 = step === 0;
        const s1 = step === 1;
        const s2 = step === 2;
        const t = lang === "vi"
          ? {
              browser: "Trình duyệt",
              browserSub: "Khách hàng",
              merchant: "Merchant",
              merchantSub: "Máy chủ cửa hàng",
              gateway: "Cổng Ví",
              gatewaySub: "Payment Gateway",
              db: "Order DB",
              redirectPill: "Return URL · chỉ UI",
              ipnPill: "S2S IPN · HMAC ✓",
              guardPill: "timingSafeEqual + Idempotency",
              commitPill: s2 ? "PENDING → SUCCESS" : "Khóa tồn kho: PENDING"
            }
          : {
              browser: "Browser",
              browserSub: "Customer UI",
              merchant: "Merchant",
              merchantSub: "Backend Server",
              gateway: "Gateway",
              gatewaySub: "E-Wallet Provider",
              db: "Order DB",
              redirectPill: "Return URL · UI only",
              ipnPill: "S2S IPN · HMAC ✓",
              guardPill: "timingSafeEqual + Idempotency",
              commitPill: s2 ? "PENDING → SUCCESS" : "Stock Hold: PENDING"
            };

        return `
          <svg class="stage-svg" viewBox="0 0 780 350" role="img" aria-label="Stage 1 E-Wallet Payment Architecture Diagram">
            <defs>
              <marker id="arr-ink-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
              </marker>
              <marker id="arr-good-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--good)"/>
              </marker>
              <marker id="arr-warn-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn)"/>
              </marker>
            </defs>

            <!-- Untrusted Redirect Path: Gateway -> Browser -> Merchant -->
            <g class="svg-flow ${s0 ? "is-active" : "is-dim"}">
              <path id="s1-redirect" d="M 575 102 C 425 42, 220 56, 132 145" fill="none" stroke="var(--warn)" stroke-width="${s0 ? 2.6 : 1.7}" stroke-dasharray="6 5" marker-end="url(#arr-warn-1)"/>
              <path d="M 190 218 L 325 198" fill="none" stroke="var(--warn)" stroke-width="${s0 ? 2.4 : 1.5}" stroke-dasharray="5 5" marker-end="url(#arr-warn-1)"/>
              ${s0 ? '<circle r="5" fill="var(--warn)" stroke="var(--ink)" stroke-width="1.4"><animateMotion dur="2.6s" repeatCount="indefinite" path="M 575 102 C 425 42, 220 56, 132 145"/></circle>' : ""}
              <g transform="translate(230, 56)">
                <rect x="0" y="0" width="176" height="26" rx="13" fill="var(--svg-pill-bg)" stroke="${s0 ? "var(--warn)" : "var(--ink)"}" stroke-width="1.5"/>
                <circle cx="15" cy="13" r="4" fill="var(--warn)"/>
                <text x="27" y="17" class="svg-pill-txt">${t.redirectPill}</text>
              </g>
            </g>

            <!-- Authoritative S2S IPN Path: Gateway -> Merchant -->
            <g class="svg-flow ${s1 || s2 ? "is-active" : "is-dim"}">
              <path d="M 565 138 L 456 174" fill="none" stroke="var(--good)" stroke-width="${s1 ? 3 : 2.1}" marker-end="url(#arr-good-1)"/>
              ${s1 ? '<circle r="5.2" fill="var(--good)" stroke="var(--ink)" stroke-width="1.4"><animateMotion dur="1.7s" repeatCount="indefinite" path="M 565 138 L 456 174"/></circle>' : ""}
            </g>

            <!-- State Commit Path: Merchant -> Order DB -->
            <g class="svg-flow ${s2 ? "is-active" : "is-dim"}">
              <path d="M 452 222 L 568 264" fill="none" stroke="${s2 ? "var(--good)" : "var(--ink)"}" stroke-width="${s2 ? 3 : 1.7}" stroke-dasharray="${s2 ? "none" : "4 4"}" marker-end="url(#${s2 ? "arr-good-1" : "arr-ink-1"})"/>
              ${s2 ? '<circle r="5.2" fill="var(--good)" stroke="var(--ink)" stroke-width="1.4"><animateMotion dur="1.5s" repeatCount="indefinite" path="M 452 222 L 568 264"/></circle>' : ""}
            </g>

            <!-- NODE 1: Customer Browser (Isometric Tablet/Platform) -->
            <g transform="translate(125, 212)" class="svg-node ${s0 ? "is-focus" : ""}">
              <polygon points="0,-44 78,-8 0,28 -78,-8" fill="var(--svg-shadow)" transform="translate(0, 14)" opacity="0.22"/>
              <polygon points="0,-44 78,-8 0,28 -78,-8" fill="var(--svg-cream)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="-78,-8 0,28 0,39 -78,3" fill="var(--svg-cream-side)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="78,-8 0,28 0,39 78,3" fill="var(--svg-cream-dark)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <!-- Screen inlay -->
              <polygon points="0,-34 58,-8 0,18 -58,-8" fill="var(--svg-blue-soft)" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
              <text x="0" y="-4" text-anchor="middle" class="svg-node-sm">${t.browser}</text>
              <g transform="translate(-54, 48)">
                <rect x="0" y="0" width="108" height="24" rx="12" fill="var(--svg-pill-bg)" stroke="var(--ink)" stroke-width="1.4"/>
                <text x="54" y="16" text-anchor="middle" class="svg-pill-txt">${t.browserSub}</text>
              </g>
            </g>

            <!-- NODE 2: Merchant Server (Isometric Blue Cube) -->
            <g transform="translate(390, 195)" class="svg-node ${s1 ? "is-focus" : ""}">
              <polygon points="0,-54 62,-24 0,6 -62,-24" fill="var(--svg-shadow)" transform="translate(0, 56)" opacity="0.2"/>
              <polygon points="0,-54 62,-24 0,6 -62,-24" fill="var(--svg-blue-top)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="-62,-24 0,6 0,50 -62,20" fill="var(--svg-blue-left)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="62,-24 0,6 0,50 62,20" fill="var(--svg-blue-right)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <!-- Server glyph -->
              <rect x="-15" y="-36" width="30" height="9" rx="2.5" fill="var(--svg-pill-bg)" stroke="var(--ink)" stroke-width="1.3"/>
              <circle cx="-8" cy="-31.5" r="1.6" fill="var(--good)"/>
              <line x1="-2" y1="-31.5" x2="10" y2="-31.5" stroke="var(--ink)" stroke-width="1.3" stroke-linecap="round"/>
              <text x="0" y="-13" text-anchor="middle" class="svg-node-title">${t.merchant}</text>
              <text x="0" y="28" text-anchor="middle" class="svg-node-sub">Node.js</text>
              <!-- Guard Pill -->
              <g transform="translate(-104, 62)">
                <rect x="0" y="0" width="208" height="25" rx="12.5" fill="${s1 ? "var(--violet)" : "var(--svg-pill-bg)"}" stroke="var(--ink)" stroke-width="1.5"/>
                <text x="104" y="16.5" text-anchor="middle" class="svg-pill-txt">${t.guardPill}</text>
              </g>
            </g>

            <!-- NODE 3: Payment Gateway (Isometric Violet Cube) -->
            <g transform="translate(642, 118)" class="svg-node ${s1 ? "is-focus" : ""}">
              <polygon points="0,-46 56,-19 0,8 -56,-19" fill="var(--svg-violet-top)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="-56,-19 0,8 0,46 -56,19" fill="var(--svg-violet-left)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="56,-19 0,8 0,46 56,19" fill="var(--svg-violet-right)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <text x="0" y="-14" text-anchor="middle" class="svg-node-title">${t.gateway}</text>
              <text x="0" y="26" text-anchor="middle" class="svg-node-sub">E-Wallet</text>
            </g>

            <!-- Floating IPN Pill Overlay (always above cubes, clear of Gateway) -->
            <g class="svg-flow ${s1 || s2 ? "is-active" : "is-dim"}" transform="translate(414, 96)">
              <rect x="0" y="0" width="154" height="26" rx="13" fill="var(--svg-pill-bg)" stroke="${s1 ? "var(--good)" : "var(--ink)"}" stroke-width="1.5"/>
              <circle cx="14" cy="13" r="4" fill="var(--good)"/>
              <text x="25" y="17" class="svg-pill-txt">${t.ipnPill}</text>
            </g>

            <!-- NODE 4: Order Ledger DB (Isometric Green Cylinder) -->
            <g transform="translate(642, 268)" class="svg-node ${s2 ? "is-focus" : ""}">
              <path d="M -46,-16 L -46,24 A 46 18 0 0 0 46,24 L 46,-16 Z" fill="var(--svg-green-side)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <ellipse cx="0" cy="-16" rx="46" ry="18" fill="var(--svg-green-top)" stroke="var(--ink)" stroke-width="1.8"/>
              <path d="M -46,4 A 46 18 0 0 0 46,4" fill="none" stroke="var(--ink)" stroke-width="1.2" opacity="0.45"/>
              <text x="0" y="-12" text-anchor="middle" class="svg-node-title">${t.db}</text>
              <g transform="translate(-82, 46)">
                <rect x="0" y="0" width="164" height="25" rx="12.5" fill="${s2 ? "var(--green)" : "var(--svg-pill-bg)"}" stroke="var(--ink)" stroke-width="1.5"/>
                <text x="82" y="16.5" text-anchor="middle" class="svg-pill-txt">${t.commitPill}</text>
              </g>
            </g>
          </svg>`;
      }
    },

    "stage-2": {
      en: {
        caption: "Interactive UX Flow · Active Polling Fallback (/pay/query)",
        legend: [
          { color: "var(--warn)", label: "delayed webhook" },
          { color: "var(--svg-blue-stroke)", label: "active poll /pay/query" },
          { color: "var(--good)", label: "settled receipt & UAT pass" }
        ],
        steps: [
          {
            label: "1. IPN Delay",
            note: "User scans QR and wallet deducts funds, but peak-hour latency delays the async IPN webhook.",
            hud: [
              { label: "IPN LATENCY", value: "4.2s peak", level: "warn" },
              { label: "UI FEEDBACK", value: "Confirming…", level: "neutral" },
              { label: "DOUBLE PAY", value: "Prevented", level: "good" },
              { label: "UAT GATE", value: "Active", level: "neutral" }
            ]
          },
          {
            label: "2. Poll Query",
            note: "Checkout screen stays calm and polls /v2/gateway/pay/query at safe intervals instead of failing early.",
            hud: [
              { label: "FALLBACK", value: "/pay/query", level: "good" },
              { label: "INTERVAL", value: "2.0s poll", level: "neutral" },
              { label: "HTTP STATUS", value: "200 OK", level: "good" },
              { label: "SECURITY", value: "Server-auth", level: "good" }
            ]
          },
          {
            label: "3. Receipt",
            note: "Settlement confirmed deterministically — UI transitions cleanly to Receipt and matches Given-When-Then UAT.",
            hud: [
              { label: "UI STATE", value: "Receipt ✓", level: "good" },
              { label: "ORDER", value: "SETTLED", level: "good" },
              { label: "GHERKIN AC", value: "Verified", level: "good" },
              { label: "POSTMAN", value: "100% pass", level: "good" }
            ]
          }
        ]
      },
      vi: {
        caption: "Luồng UX tương tác · Chủ động truy vấn (/pay/query)",
        legend: [
          { color: "var(--warn)", label: "Webhook trễ giờ cao điểm" },
          { color: "var(--svg-blue-stroke)", label: "Truy vấn /pay/query" },
          { color: "var(--good)", label: "Biên lai & UAT đạt" }
        ],
        steps: [
          {
            label: "1. Trễ IPN",
            note: "Khách đã quét QR và ví đã trừ tiền nhưng mạng giờ cao điểm khiến gói tin IPN về máy chủ bị trễ.",
            hud: [
              { label: "ĐỘ TRỄ IPN", value: "4.2s trễ", level: "warn" },
              { label: "GIAO DIỆN", value: "Đang xác nhận", level: "neutral" },
              { label: "TRẢ TRÙNG", value: "Đã khóa", level: "good" },
              { label: "CỔNG UAT", value: "Hoạt động", level: "neutral" }
            ]
          },
          {
            label: "2. Truy vấn",
            note: "Màn hình chờ bình tĩnh, chủ động gọi /v2/gateway/pay/query định kỳ thay vì báo lỗi sớm gây hoang mang.",
            hud: [
              { label: "DỰ PHÒNG", value: "/pay/query", level: "good" },
              { label: "CHU KỲ", value: "2.0s / lần", level: "neutral" },
              { label: "PHẢN HỒI", value: "200 OK", level: "good" },
              { label: "BẢO MẬT", value: "Xác thực S2S", level: "good" }
            ]
          },
          {
            label: "3. Biên lai",
            note: "Xác nhận thanh toán dứt khoát — tự mở màn hình biên lai và khớp 100% kịch bản Given-When-Then trên Postman.",
            hud: [
              { label: "GIAO DIỆN", value: "Biên lai ✓", level: "good" },
              { label: "ĐƠN HÀNG", value: "HOÀN TẤT", level: "good" },
              { label: "GHERKIN AC", value: "Đạt chuẩn", level: "good" },
              { label: "POSTMAN", value: "100% pass", level: "good" }
            ]
          }
        ]
      },
      renderSvg(step, lang) {
        const s0 = step === 0;
        const s1 = step === 1;
        const s2 = step === 2;
        const t = lang === "vi"
          ? {
              qr: "QR Checkout",
              qrState: s2 ? "Biên lai ✓" : s1 ? "Đang kiểm tra…" : "Đếm ngược 04:48",
              api: "Merchant",
              gw: "Gateway",
              uat: "UAT Gate",
              delayPill: "IPN chậm 4.2s",
              pollPill: "GET /pay/query · 2s",
              uatPill: s2 ? "Given-When-Then ✓" : "Kịch bản Gherkin"
            }
          : {
              qr: "QR Checkout",
              qrState: s2 ? "Receipt Ready ✓" : s1 ? "Polling status…" : "Countdown 04:48",
              api: "Merchant",
              gw: "Gateway",
              uat: "UAT Gate",
              delayPill: "IPN delayed 4.2s",
              pollPill: "GET /pay/query · 2s",
              uatPill: s2 ? "Given-When-Then ✓" : "Gherkin Suite"
            };

        return `
          <svg class="stage-svg" viewBox="0 0 780 350" role="img" aria-label="Stage 2 Checkout UX and Polling Fallback Diagram">
            <defs>
              <marker id="arr-good-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--good)"/>
              </marker>
              <marker id="arr-warn-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn)"/>
              </marker>
              <marker id="arr-blue-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-blue-stroke)"/>
              </marker>
            </defs>

            <!-- Delayed Webhook Path -->
            <g class="svg-flow ${s0 ? "is-active" : "is-dim"}">
              <path d="M 565 112 C 510 88, 465 98, 434 140" fill="none" stroke="var(--warn)" stroke-width="${s0 ? 2.6 : 1.6}" stroke-dasharray="4 6" marker-end="url(#arr-warn-2)"/>
              ${s0 ? '<circle r="5" fill="var(--warn)" stroke="var(--ink)" stroke-width="1.4"><animateMotion dur="3.4s" repeatCount="indefinite" path="M 565 112 C 510 88, 465 98, 434 140"/></circle>' : ""}
              <g transform="translate(415, 56)">
                <rect x="0" y="0" width="138" height="25" rx="12.5" fill="var(--svg-pill-bg)" stroke="${s0 ? "var(--warn)" : "var(--ink)"}" stroke-width="1.5"/>
                <circle cx="14" cy="12.5" r="4" fill="var(--warn)"/>
                <text x="25" y="16.5" class="svg-pill-txt">${t.delayPill}</text>
              </g>
            </g>

            <!-- Active Polling Path: QR UI <-> Merchant <-> Gateway -->
            <g class="svg-flow ${s1 ? "is-active" : "is-dim"}">
              <path d="M 192 192 L 326 192" fill="none" stroke="var(--svg-blue-stroke)" stroke-width="${s1 ? 2.8 : 1.7}" stroke-dasharray="6 4" marker-end="url(#arr-blue-2)"/>
              <path d="M 456 178 L 566 142" fill="none" stroke="var(--svg-blue-stroke)" stroke-width="${s1 ? 2.8 : 1.7}" stroke-dasharray="6 4" marker-end="url(#arr-blue-2)"/>
              ${s1 ? '<circle r="5" fill="var(--svg-blue-stroke)" stroke="var(--ink)" stroke-width="1.3"><animateMotion dur="1.6s" repeatCount="indefinite" path="M 192 192 L 326 192"/></circle><circle r="5" fill="var(--svg-blue-stroke)" stroke="var(--ink)" stroke-width="1.3"><animateMotion dur="1.6s" repeatCount="indefinite" path="M 456 178 L 566 142"/></circle>' : ""}
              <g transform="translate(202, 130)">
                <rect x="0" y="0" width="156" height="25" rx="12.5" fill="var(--svg-pill-bg)" stroke="${s1 ? "var(--svg-blue-stroke)" : "var(--ink)"}" stroke-width="1.5"/>
                <circle cx="14" cy="12.5" r="4" fill="var(--svg-blue-stroke)"/>
                <text x="25" y="16.5" class="svg-pill-txt">${t.pollPill}</text>
              </g>
            </g>

            <!-- Settled Return + UAT Verification -->
            <g class="svg-flow ${s2 ? "is-active" : "is-dim"}">
              <path d="M 328 214 L 194 214" fill="none" stroke="var(--good)" stroke-width="${s2 ? 3 : 1.6}" marker-end="url(#arr-good-2)"/>
              <path d="M 452 222 L 568 262" fill="none" stroke="var(--good)" stroke-width="${s2 ? 2.8 : 1.6}" marker-end="url(#arr-good-2)"/>
              ${s2 ? '<circle r="5" fill="var(--good)" stroke="var(--ink)" stroke-width="1.4"><animateMotion dur="1.5s" repeatCount="indefinite" path="M 328 214 L 194 214"/></circle>' : ""}
            </g>

            <!-- NODE 1: QR Checkout Card -->
            <g transform="translate(124, 198)" class="svg-node ${s0 || s2 ? "is-focus" : ""}">
              <rect x="-64" y="-62" width="128" height="124" rx="14" fill="var(--ink)" transform="translate(3, 4)" opacity="0.9"/>
              <rect x="-64" y="-62" width="128" height="124" rx="14" fill="var(--svg-cream)" stroke="var(--ink)" stroke-width="1.8"/>
              <text x="0" y="-38" text-anchor="middle" class="svg-node-title">${t.qr}</text>
              <!-- Mini QR motif -->
              <g transform="translate(-22, -26)">
                <rect x="0" y="0" width="44" height="44" rx="6" fill="var(--svg-pill-bg)" stroke="var(--ink)" stroke-width="1.4"/>
                <rect x="6" y="6" width="12" height="12" rx="1.5" fill="none" stroke="var(--ink)" stroke-width="2"/>
                <rect x="26" y="6" width="12" height="12" rx="1.5" fill="none" stroke="var(--ink)" stroke-width="2"/>
                <rect x="6" y="26" width="12" height="12" rx="1.5" fill="none" stroke="var(--ink)" stroke-width="2"/>
                <rect x="25" y="25" width="6" height="6" fill="var(--ink)"/>
                <rect x="33" y="33" width="5" height="5" fill="var(--ink)"/>
              </g>
              <g transform="translate(-54, 28)">
                <rect x="0" y="0" width="108" height="22" rx="11" fill="${s2 ? "var(--green)" : s1 ? "var(--svg-blue-soft)" : "var(--sand)"}" stroke="var(--ink)" stroke-width="1.3"/>
                <text x="54" y="14.5" text-anchor="middle" class="svg-pill-txt">${t.qrState}</text>
              </g>
            </g>

            <!-- NODE 2: Merchant API Cube -->
            <g transform="translate(396, 195)" class="svg-node ${s1 ? "is-focus" : ""}">
              <polygon points="0,-52 62,-23 0,6 -62,-23" fill="var(--svg-blue-top)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="-62,-23 0,6 0,48 -62,19" fill="var(--svg-blue-left)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="62,-23 0,6 0,48 62,19" fill="var(--svg-blue-right)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <text x="0" y="-17" text-anchor="middle" class="svg-node-title">${t.api}</text>
              <text x="0" y="26" text-anchor="middle" class="svg-node-sub">API · Poll</text>
            </g>

            <!-- NODE 3: Gateway /pay/query -->
            <g transform="translate(636, 122)" class="svg-node ${s0 || s1 ? "is-focus" : ""}">
              <polygon points="0,-46 58,-19 0,8 -58,-19" fill="var(--svg-sand-top)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="-58,-19 0,8 0,46 -58,19" fill="var(--svg-sand-left)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="58,-19 0,8 0,46 58,19" fill="var(--svg-sand-right)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <text x="0" y="-14" text-anchor="middle" class="svg-node-title">${t.gw}</text>
              <text x="0" y="26" text-anchor="middle" class="svg-node-sub">/pay/query</text>
            </g>

            <!-- NODE 4: UAT & Postman Gate -->
            <g transform="translate(636, 268)" class="svg-node ${s2 ? "is-focus" : ""}">
              <polygon points="0,-44 60,-17 0,10 -60,-17" fill="var(--svg-green-top)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="-60,-17 0,10 0,44 -60,17" fill="var(--svg-green-side)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="60,-17 0,10 0,44 60,17" fill="var(--svg-green-dark)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <text x="0" y="-13" text-anchor="middle" class="svg-node-title">${t.uat}</text>
              <text x="0" y="26" text-anchor="middle" class="svg-node-sub">Postman</text>
              <g transform="translate(-74, 48)">
                <rect x="0" y="0" width="148" height="24" rx="12" fill="${s2 ? "var(--green)" : "var(--svg-pill-bg)"}" stroke="var(--ink)" stroke-width="1.4"/>
                <text x="74" y="15.5" text-anchor="middle" class="svg-pill-txt">${t.uatPill}</text>
              </g>
            </g>
          </svg>`;
      }
    },

    "stage-3": {
      en: {
        caption: "Interactive Data Pipeline · Three-Way Settlement Reconciliation",
        legend: [
          { color: "var(--good)", label: "matched ledger" },
          { color: "var(--bad)", label: "MISSING_IPN defect" },
          { color: "var(--warn)", label: "AMOUNT_MISMATCH / T+1" }
        ],
        steps: [
          {
            label: "1. 3-Way Join",
            note: "SQL CTE cross-joins Merchant Orders, Gateway Transaction Logs and Bank Settlement statements by order_id.",
            hud: [
              { label: "SOURCES", value: "3 Ledgers", level: "good" },
              { label: "ENGINE", value: "SQLite CTE", level: "neutral" },
              { label: "JOIN KEY", value: "order_id", level: "neutral" },
              { label: "COVERAGE", value: "100% rows", level: "good" }
            ]
          },
          {
            label: "2. Flag Drift",
            note: "Case rules immediately isolate settled bank credits with unpaid orders (MISSING_IPN) and net fee discrepancies (AMOUNT_MISMATCH).",
            hud: [
              { label: "MISSING_IPN", value: "2 flagged", level: "bad" },
              { label: "MISMATCH", value: "1 fee diff", level: "warn" },
              { label: "CARD TEST", value: "0-amt rule", level: "warn" },
              { label: "AUDIT", value: "Deterministic", level: "good" }
            ]
          },
          {
            label: "3. Close Loop",
            note: "Separates true engineering bugs from T+1 bank cutoff timing and feeds funnel drop-offs directly into the product backlog.",
            hud: [
              { label: "TRUE BUGS", value: "Isolated", level: "good" },
              { label: "T+1 CUTOFF", value: "Explained", level: "good" },
              { label: "FUNNEL FIX", value: "Deep-link UX", level: "good" },
              { label: "NET DRIFT", value: "0.00%", level: "good" }
            ]
          }
        ]
      },
      vi: {
        caption: "Luồng dữ liệu tương tác · Đối soát tài chính ba bên",
        legend: [
          { color: "var(--good)", label: "Khớp sổ cái (MATCHED)" },
          { color: "var(--bad)", label: "Lỗi thiếu IPN (MISSING_IPN)" },
          { color: "var(--warn)", label: "Lệch tiền / T+1 cutoff" }
        ],
        steps: [
          {
            label: "1. Kết nối 3 bên",
            note: "Truy vấn SQL CTE nối chéo Sổ đơn hàng, Nhật ký Cổng ví và Sao kê Ngân hàng theo khóa order_id.",
            hud: [
              { label: "NGUỒN SỔ", value: "3 Sổ cái", level: "good" },
              { label: "CÔNG CỤ", value: "SQLite CTE", level: "neutral" },
              { label: "KHÓA NỐI", value: "order_id", level: "neutral" },
              { label: "PHẠM VI", value: "100% dòng", level: "good" }
            ]
          },
          {
            label: "2. Bóc tách lệch",
            note: "Tự động gắn cờ ca tiền đã về ngân hàng nhưng đơn chưa chốt (MISSING_IPN) và ca lệch phí quyết toán (AMOUNT_MISMATCH).",
            hud: [
              { label: "MISSING_IPN", value: "2 ca lỗi", level: "bad" },
              { label: "LỆCH TIỀN", value: "1 ca phí", level: "warn" },
              { label: "THỬ THẺ", value: "Luật 0-đồng", level: "warn" },
              { label: "KIỂM TOÁN", value: "Tất định", level: "good" }
            ]
          },
          {
            label: "3. Khép vòng lặp",
            note: "Tách bạch lỗi kỹ thuật thật khỏi mốc khóa sổ T+1 và chuyển phát hiện điểm rơi phễu thành backlog cải tiến UX.",
            hud: [
              { label: "LỖI THẬT", value: "Đã cô lập", level: "good" },
              { label: "KHÓA SỔ T+1", value: "Đã tách rõ", level: "good" },
              { label: "CẢI TIẾN UX", value: "Deep-link ví", level: "good" },
              { label: "SAI LỆCH RÒNG", value: "0.00%", level: "good" }
            ]
          }
        ]
      },
      renderSvg(step, lang) {
        const s0 = step === 0;
        const s1 = step === 1;
        const s2 = step === 2;
        const t = lang === "vi"
          ? {
              m: "Sổ Merchant",
              g: "Log Gateway",
              b: "Sao kê Bank",
              cte: "SQL CTE",
              cteSub: "recon_audit",
              joinPill: "LEFT JOIN · order_id",
              flag1: "MISSING_IPN",
              flag1Sub: "Bank có · Đơn chưa Paid",
              flag2: "AMOUNT_MISMATCH",
              flag2Sub: "Lệch phí chiết khấu",
              flag3: "MATCHED · T+1 OK",
              flag3Sub: "Khớp sổ & Backlog UX"
            }
          : {
              m: "Merchant DB",
              g: "Gateway Logs",
              b: "Bank Statement",
              cte: "SQL CTE",
              cteSub: "recon_audit",
              joinPill: "LEFT JOIN · order_id",
              flag1: "MISSING_IPN",
              flag1Sub: "Settled · Order unpaid",
              flag2: "AMOUNT_MISMATCH",
              flag2Sub: "Net fee discrepancy",
              flag3: "MATCHED · T+1 OK",
              flag3Sub: "Reconciled & UX Action"
            };

        return `
          <svg class="stage-svg" viewBox="0 0 780 350" role="img" aria-label="Stage 3 Three-Way Financial Settlement Reconciliation Diagram">
            <defs>
              <marker id="arr-ink-3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
              </marker>
              <marker id="arr-bad-3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--bad)"/>
              </marker>
              <marker id="arr-warn-3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn)"/>
              </marker>
              <marker id="arr-good-3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--good)"/>
              </marker>
            </defs>

            <!-- 3 Input Lines into SQL CTE -->
            <g class="svg-flow ${s0 ? "is-active" : "is-dim"}">
              <path d="M 192 84 C 260 84, 285 152, 344 168" fill="none" stroke="var(--ink)" stroke-width="${s0 ? 2.4 : 1.6}" marker-end="url(#arr-ink-3)"/>
              <path d="M 192 182 L 342 182" fill="none" stroke="var(--ink)" stroke-width="${s0 ? 2.4 : 1.6}" marker-end="url(#arr-ink-3)"/>
              <path d="M 192 280 C 260 280, 285 212, 344 196" fill="none" stroke="var(--ink)" stroke-width="${s0 ? 2.4 : 1.6}" marker-end="url(#arr-ink-3)"/>
              ${s0 ? '<circle r="4.6" fill="var(--good)" stroke="var(--ink)" stroke-width="1.3"><animateMotion dur="1.8s" repeatCount="indefinite" path="M 192 84 C 260 84, 285 152, 344 168"/></circle><circle r="4.6" fill="var(--svg-blue-stroke)" stroke="var(--ink)" stroke-width="1.3"><animateMotion dur="2.1s" repeatCount="indefinite" path="M 192 182 L 342 182"/></circle><circle r="4.6" fill="var(--warn)" stroke="var(--ink)" stroke-width="1.3"><animateMotion dur="2.4s" repeatCount="indefinite" path="M 192 280 C 260 280, 285 212, 344 196"/></circle>' : ""}
              <g transform="translate(216, 42)">
                <rect x="0" y="0" width="150" height="24" rx="12" fill="var(--svg-pill-bg)" stroke="var(--ink)" stroke-width="1.4"/>
                <text x="75" y="15.5" text-anchor="middle" class="svg-pill-txt">${t.joinPill}</text>
              </g>
            </g>

            <!-- Output Lines from SQL CTE to Diagnostic Buckets -->
            <g class="svg-flow ${s1 ? "is-active" : "is-dim"}">
              <path d="M 468 164 C 505 150, 520 96, 558 92" fill="none" stroke="var(--bad)" stroke-width="${s1 ? 2.8 : 1.5}" marker-end="url(#arr-bad-3)"/>
              <path d="M 468 182 L 558 182" fill="none" stroke="var(--warn)" stroke-width="${s1 ? 2.8 : 1.5}" marker-end="url(#arr-warn-3)"/>
              ${s1 ? '<circle r="4.8" fill="var(--bad)" stroke="var(--ink)" stroke-width="1.3"><animateMotion dur="1.5s" repeatCount="indefinite" path="M 468 164 C 505 150, 520 96, 558 92"/></circle><circle r="4.8" fill="var(--warn)" stroke="var(--ink)" stroke-width="1.3"><animateMotion dur="1.8s" repeatCount="indefinite" path="M 468 182 L 558 182"/></circle>' : ""}
            </g>
            <g class="svg-flow ${s2 ? "is-active" : "is-dim"}">
              <path d="M 468 200 C 505 214, 520 268, 558 272" fill="none" stroke="var(--good)" stroke-width="${s2 ? 2.8 : 1.5}" marker-end="url(#arr-good-3)"/>
              ${s2 ? '<circle r="5" fill="var(--good)" stroke="var(--ink)" stroke-width="1.3"><animateMotion dur="1.5s" repeatCount="indefinite" path="M 468 200 C 505 214, 520 268, 558 272"/></circle>' : ""}
            </g>

            <!-- Cylinder 1: Merchant DB -->
            <g transform="translate(128, 84)">
              <path d="M -56,-14 L -56,16 A 56 14 0 0 0 56,16 L 56,-14 Z" fill="var(--svg-green-side)" stroke="var(--ink)" stroke-width="1.7"/>
              <ellipse cx="0" cy="-14" rx="56" ry="14" fill="var(--svg-green-top)" stroke="var(--ink)" stroke-width="1.7"/>
              <text x="0" y="-10" text-anchor="middle" class="svg-node-sm">${t.m}</text>
              <text x="0" y="16" text-anchor="middle" class="svg-node-sub">merchant_orders</text>
            </g>

            <!-- Cylinder 2: Gateway Logs -->
            <g transform="translate(128, 182)">
              <path d="M -56,-14 L -56,16 A 56 14 0 0 0 56,16 L 56,-14 Z" fill="var(--svg-blue-left)" stroke="var(--ink)" stroke-width="1.7"/>
              <ellipse cx="0" cy="-14" rx="56" ry="14" fill="var(--svg-blue-top)" stroke="var(--ink)" stroke-width="1.7"/>
              <text x="0" y="-10" text-anchor="middle" class="svg-node-sm">${t.g}</text>
              <text x="0" y="16" text-anchor="middle" class="svg-node-sub">gateway_txns</text>
            </g>

            <!-- Cylinder 3: Bank Settlement -->
            <g transform="translate(128, 280)">
              <path d="M -56,-14 L -56,16 A 56 14 0 0 0 56,16 L 56,-14 Z" fill="var(--svg-sand-left)" stroke="var(--ink)" stroke-width="1.7"/>
              <ellipse cx="0" cy="-14" rx="56" ry="14" fill="var(--svg-sand-top)" stroke="var(--ink)" stroke-width="1.7"/>
              <text x="0" y="-10" text-anchor="middle" class="svg-node-sm">${t.b}</text>
              <text x="0" y="16" text-anchor="middle" class="svg-node-sub">bank_settlements</text>
            </g>

            <!-- Center Hub: SQL CTE Cube -->
            <g transform="translate(408, 182)" class="svg-node is-focus">
              <polygon points="0,-54 60,-24 0,6 -60,-24" fill="var(--svg-violet-top)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="-60,-24 0,6 0,52 -60,22" fill="var(--svg-violet-left)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <polygon points="60,-24 0,6 0,52 60,22" fill="var(--svg-violet-right)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
              <text x="0" y="-18" text-anchor="middle" class="svg-node-title">${t.cte}</text>
              <text x="0" y="28" text-anchor="middle" class="svg-node-sub">${t.cteSub}</text>
            </g>

            <!-- Output Card 1: MISSING_IPN -->
            <g transform="translate(562, 62)" opacity="${s1 ? 1 : 0.62}">
              <rect x="2" y="3" width="188" height="58" rx="10" fill="var(--ink)"/>
              <rect x="0" y="0" width="188" height="58" rx="10" fill="var(--warn-bg)" stroke="var(--ink)" stroke-width="1.6"/>
              <rect x="0" y="0" width="6" height="58" rx="3" fill="var(--bad)"/>
              <text x="16" y="23" class="svg-card-kicker" fill="var(--warn-ink)">${t.flag1}</text>
              <text x="16" y="42" class="svg-card-sub">${t.flag1Sub}</text>
            </g>

            <!-- Output Card 2: AMOUNT_MISMATCH -->
            <g transform="translate(562, 153)" opacity="${s1 ? 1 : 0.62}">
              <rect x="2" y="3" width="188" height="58" rx="10" fill="var(--ink)"/>
              <rect x="0" y="0" width="188" height="58" rx="10" fill="var(--sand)" stroke="var(--ink)" stroke-width="1.6"/>
              <rect x="0" y="0" width="6" height="58" rx="3" fill="var(--warn)"/>
              <text x="16" y="23" class="svg-card-kicker" fill="var(--ink)">${t.flag2}</text>
              <text x="16" y="42" class="svg-card-sub">${t.flag2Sub}</text>
            </g>

            <!-- Output Card 3: MATCHED / T+1 -->
            <g transform="translate(562, 244)" opacity="${s2 ? 1 : 0.62}">
              <rect x="2" y="3" width="188" height="58" rx="10" fill="var(--ink)"/>
              <rect x="0" y="0" width="188" height="58" rx="10" fill="var(--green-tile)" stroke="var(--ink)" stroke-width="1.6"/>
              <rect x="0" y="0" width="6" height="58" rx="3" fill="var(--good)"/>
              <text x="16" y="23" class="svg-card-kicker" fill="var(--ink)">${t.flag3}</text>
              <text x="16" y="42" class="svg-card-sub">${t.flag3Sub}</text>
            </g>
          </svg>`;
      }
    }
  };

  function renderStageMarkup(stageId, lang, options) {
    if (stageId === "dinesync") {
      return renderDineSyncWrapper(lang, options);
    }
    const def = DIAGRAMS[stageId];
    if (!def) return "";
    const opts = options || {};
    const step = typeof opts.step === "number" ? opts.step : 1;
    const compact = Boolean(opts.compact);
    const loc = def[lang] || def.en;
    const activeStep = loc.steps[step] || loc.steps[0];

    const hudHtml = activeStep.hud
      .map(
        (c) => `
        <div class="hud-chip is-${c.level}">
          <span class="hud-chip__label">${c.label}</span>
          <span class="hud-chip__value">${c.value}</span>
        </div>`
      )
      .join("");

    const stepBtns = loc.steps
      .map(
        (st, idx) => `
        <button class="stage-step-btn ${idx === step ? "is-active" : ""}" type="button" data-diagram-step="${idx}" aria-pressed="${idx === step}">
          ${st.label}
        </button>`
      )
      .join("");

    const legendHtml = loc.legend
      .map(
        (item) => `
        <span class="stage-legend__item">
          <i class="stage-legend__dot" style="background:${item.color}"></i>${item.label}
        </span>`
      )
      .join("");

    return `
      <figure class="diagram-stage ${compact ? "is-compact" : ""}" data-diagram-root="${stageId}" data-diagram-step-current="${step}">
        <div class="stage-head">
          <div class="stage-hud">${hudHtml}</div>
          <div class="stage-controls" role="group" aria-label="Diagram steps">
            ${stepBtns}
          </div>
        </div>
        <div class="stage-canvas">
          ${def.renderSvg(step, lang)}
        </div>
        <div class="stage-foot">
          <div class="stage-legend">${legendHtml}</div>
          ${!compact ? `<p class="stage-note">${activeStep.note}</p>` : ""}
        </div>
      </figure>`;
  }

  function bindDiagrams(container, getLang) {
    const scope = container || document;
    scope.querySelectorAll("[data-diagram-root]").forEach((rootEl) => {
      if (rootEl.dataset.diagramBound === "1") return;
      rootEl.dataset.diagramBound = "1";
      rootEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-diagram-step]");
        if (!btn) return;
        const stageId = rootEl.dataset.diagramRoot;
        const nextStep = Number(btn.dataset.diagramStep);
        const compact = rootEl.classList.contains("is-compact");
        const lang = typeof getLang === "function" ? getLang() : "en";
        const wrapper = document.createElement("div");
        wrapper.innerHTML = renderStageMarkup(stageId, lang, { step: nextStep, compact });
        const nextEl = wrapper.firstElementChild;
        if (nextEl) {
          rootEl.replaceWith(nextEl);
          bindDiagrams(nextEl.parentElement || document, getLang);
        }
      });
    });

    scope.querySelectorAll("[data-ds-phone]").forEach((phoneRoot) => {
      if (phoneRoot.dataset.dsBound === "1") return;
      phoneRoot.dataset.dsBound = "1";
      if (!phoneRoot._dsState) {
        const initStep = Number(phoneRoot.dataset.dsInitStep);
        phoneRoot._dsState = createDefaultPhoneState(Number.isNaN(initStep) ? 1 : initStep);
      }

      phoneRoot.addEventListener("click", (e) => {
        const target = e.target instanceof Element ? e.target : null;
        if (!target) return;
        const btn = target.closest(
          "button[data-ds-step], button[data-ds-role], button[data-ds-veto], button[data-ds-like], button[data-ds-pick-venue], button[data-ds-toggle], button[data-ds-beer], button[data-ds-action], button[data-ds-help], button[data-ds-tip]"
        );

        const state = phoneRoot._dsState;
        const compact = phoneRoot.dataset.dsCompact === "1";

        if (!btn || !phoneRoot.contains(btn) || btn.disabled) {
          if (state.openTipId) {
            state.openTipId = null;
            const lang = typeof getLang === "function" ? getLang() : "en";
            phoneRoot.innerHTML = renderDineSyncInner(lang, state, compact);
          }
          return;
        }

        let focusSelector = "";

        if (btn.hasAttribute("data-ds-help")) {
          const val = btn.dataset.dsHelp;
          state.helpOpen = val === "close" ? false : !state.helpOpen;
          state.openTipId = null;
          focusSelector = 'button[data-ds-help="toggle"]';
        } else if (btn.hasAttribute("data-ds-tip")) {
          const id = btn.dataset.dsTip;
          state.openTipId = state.openTipId === id ? null : id;
          focusSelector = `button[data-ds-tip="${id}"]`;
        } else if (btn.hasAttribute("data-ds-step")) {
          const val = btn.dataset.dsStep;
          state.step = Number(val);
          state.helpOpen = false;
          state.openTipId = null;
          focusSelector = `button[data-ds-step="${val}"]`;
        } else if (btn.hasAttribute("data-ds-role")) {
          const val = btn.dataset.dsRole;
          state.role = val === "host" ? "host" : "member";
          state.openTipId = null;
          focusSelector = `button[data-ds-role="${val}"]`;
        } else if (btn.hasAttribute("data-ds-veto")) {
          const id = btn.dataset.dsVeto;
          const idx = state.vetoes.indexOf(id);
          if (idx >= 0) state.vetoes.splice(idx, 1);
          else state.vetoes.push(id);
          state.openTipId = null;
          focusSelector = `button[data-ds-veto="${id}"]`;
        } else if (btn.hasAttribute("data-ds-like")) {
          const id = btn.dataset.dsLike;
          const idx = state.memberLikes.indexOf(id);
          if (idx >= 0) state.memberLikes.splice(idx, 1);
          else state.memberLikes.push(id);
          state.openTipId = null;
          focusSelector = `button[data-ds-like="${id}"]`;
        } else if (btn.hasAttribute("data-ds-pick-venue")) {
          const id = btn.dataset.dsPickVenue;
          state.hostPickedVenueId = state.hostPickedVenueId === id ? null : id;
          state.openTipId = null;
          focusSelector = `button[data-ds-pick-venue="${id}"]`;
        } else if (btn.hasAttribute("data-ds-toggle")) {
          const key = btn.dataset.dsToggle;
          if (key === "dish1") state.claimedDish1 = !state.claimedDish1;
          if (key === "dish2") state.claimedDish2 = !state.claimedDish2;
          state.openTipId = null;
          focusSelector = `button[data-ds-toggle="${key}"]`;
        } else if (btn.hasAttribute("data-ds-beer")) {
          const val = btn.dataset.dsBeer;
          state.drinkQty = Math.max(0, Math.min(2, state.drinkQty + Number(val)));
          state.openTipId = null;
          focusSelector = `button[data-ds-beer="${val}"]`;
        } else if (btn.hasAttribute("data-ds-action")) {
          const act = btn.dataset.dsAction;
          if (act === "toggle-paid") {
            state.paidByMember = !state.paidByMember;
            focusSelector = `button[data-ds-action="${act}"]`;
          } else if (act === "toggle-confirm") {
            state.hostConfirmed = !state.hostConfirmed;
            focusSelector = `button[data-ds-action="${act}"]`;
          } else if (act === "host-fill-lock") {
            state.drinkQty = 2;
            state.step = 2;
            state.helpOpen = false;
            focusSelector = 'button[data-ds-step="2"]';
          }
          state.openTipId = null;
        } else {
          return;
        }

        const lang = typeof getLang === "function" ? getLang() : "en";
        phoneRoot.innerHTML = renderDineSyncInner(lang, state, compact);

        if (e.detail === 0 && focusSelector) {
          const nextBtn = phoneRoot.querySelector(focusSelector);
          if (nextBtn && !nextBtn.disabled) {
            nextBtn.focus({ preventScroll: true });
          }
        }
      });
    });
  }

  window.PORTFOLIO_DIAGRAMS = {
    renderStage: renderStageMarkup,
    bind: bindDiagrams
  };
})();
