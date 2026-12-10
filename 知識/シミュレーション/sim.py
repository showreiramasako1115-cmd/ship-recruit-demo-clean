# -*- coding: utf-8 -*-
"""
100億マンダラのシミュレーション（2026-12-10、Claude が作成）

何をするか：
  マンダラに書いた行動を、2026年12月から2041年12月まで、月ごと・年ごとに何万回も動かす。
  まわりの人（勤め先・家族・団体・船会社の社長・若い人・役所・仲間の候補・競争相手）は、
  毎回ちがう性格を引く。その上で「どの節目に何％の回で届いたか」を数える。

大事な注意：
  人の動き方の割合は、ほとんどが Claude の見積もり（幅で置いた）。確かな数字ではない。
  根っこがある物は、その行に「根っこ：」と書いた。
  答えの％そのものより、「どの行を直すと何倍になるか」を見るための道具。

お金の単位は「万円／年」。100億円 ＝ 1,000,000。
使い方： python3 sim.py [回数]
"""
import random
import sys
from dataclasses import dataclass, replace
from multiprocessing import Pool

U = random.uniform


@dataclass(frozen=True)
class Plan:
    name: str
    # --- 許しの所 ---
    emp_second_road: bool = False   # 勤め先が「だめ」の時の2本目の道を先に用意（お金をもらわない間はよいか、も聞く。勤め先の採用を手伝う案も出す）
    photo_second_road: bool = False # 船内の写真がだめでも作れる絵（港・陸・3D）を先に用意
    family_in_dec: bool = False     # 家族と、お金と時間の上限を「26年12月中」に決める（日付なし→日付あり）
    # --- 動く量 ---
    sea_prep: bool = False          # 船に乗る前に、送る文をまとめて作り、予約で出す
    asks_per_week: float = 1.0      # 1週間に頼む会社の数
    # --- 払う相手 ---
    group_when_2: bool = False      # 団体・市への提案を「9月」と決めず、「問い合わせが2社で出た次の月」に出す（1社だけの時は出さない）
    free_slots: int = 3             # 無料で作る会社の数
    assoc_broadcast: bool = False   # 団体に「3社教えて」ではなく「会員の会社みんなに、無料の知らせを1回流して」と頼む
    referral_ask: bool = False      # 問い合わせが出た会社の社長に、毎回「同じ事で困っている社長を1人教えて」と頼む
    # --- 値段 ---
    price5_dynamic: bool = False    # 月5万円の商品を「28年に1社」ではなく「問い合わせが出て払っている会社の全部」に、27年から出す
    # --- 人 ---
    operator_rule: str = "2031"     # "2031"=2030年から探す ／ "at5"=払う会社が5社になった時から探す
    partner_from_known: bool = False  # 営業の仲間を、知らない人に月2人会う前に、団体・交流会ですでに会う人から探す（4月から）
    # --- 2029年より先の作り方 ---
    all_up: bool = False            # 月2万円は入口だけにして、1年のうちに全部の客を上の商品（年60〜100万円）に上げる作りにする
    assoc_channel: bool = False     # どの業種でも、先にその業種の団体と組み、団体から会員の会社に広めてもらう
    capital_early: bool = False     # 「5社・上の商品・毎日動く人」がそろったら、すぐ外のお金を探す（年商1,000万円を待たない）
    fix: tuple = ()                 # 見積もりの幅を、1つの数字に固定する時に使う（例：(("inq", 0.5),)）
    more_industries: bool = False   # 船・港・物流・建設で止めず、介護・製造など人が足りない現場の仕事へ広げる


def one_run(plan: Plan, rnd: random.Random):
    R = rnd.random
    u = rnd.uniform
    fx = dict(plan.fix)

    def d(name, lo, hi):
        return fx[name] if name in fx else u(lo, hi)

    # ====== まわりの人の性格を引く（1回の世界） ======
    # 勤め先。根っこ：副業を進んで認める会社は約12％（東京商工リサーチ 2025年12月）。小さい会社は決まりなしで話し合いが多い（日本政策金融公庫 2024）。
    # 船員は求人倍率 4.97倍（国交省 2025年）で、会社は辞められたくない。→「よい／届ければよい／話せばよい」を合わせて 40〜70％と置く。
    emp_p = d("emp", 0.40, 0.70) + (0.10 if plan.emp_second_road else 0.0)
    emp_ok = R() < emp_p
    emp_fix_q = 0.22 if plan.emp_second_road else 0.08   # だめだった時、3か月ごとに話がまとまる割合
    # 船内の写真
    photo_ok = R() < d("photo", 0.40, 0.75)
    quality = 1.0 if photo_ok else (0.85 if plan.photo_second_road else 0.60)
    # 役所。届出が軽い 85％、重い 15％（重いと、お金をもらえる月が遅れる）
    paid_from = 2 if R() < 0.85 else rnd.randint(6, 10)
    # 団体。動画は頼まれている（3月に出す）。紹介が出るかは 45〜80％
    assoc_month = 3 if R() < 0.85 else rnd.randint(4, 6)
    assoc_intro = R() < d("assoc", 0.45, 0.80)
    # 社長。根っこ：江副は1日12社回って決まるのは約1割。本人が聞いた社長は「実績があれば1本1万円なら」。
    cold_p = d("cold", 0.05, 0.15)      # 知らない会社が「無料なら」と言う割合
    warm_p = d("warm", 0.30, 0.60)      # 団体から紹介された会社が言う割合
    # 若い人。動画2本で30日のうちに問い合わせが1件でも出る割合（根っこ薄い。幅を広く）
    inq_p = d("inq", 0.15, 0.50) * quality
    pay_yes = d("pay", 0.30, 0.60)     # 問い合わせが出た会社が月2万円を払う割合
    pay_no = 0.03
    churn_m = u(0.015, 0.040)   # 払う会社が毎月やめる割合
    r5 = d("r5", 0.08, 0.25)          # 月5万円の商品に「うん」と言う割合。根っこ：26年12月は「月3万円は高い」と全員が言った
    # 本人。船に乗る月の割合（未確認）と、止まってしまう割合
    sea_frac = d("sea", 0.30, 0.60)
    sea_factor = 0.70 if plan.sea_prep else 0.30
    quit_h = d("quit", 0.004, 0.015) * (0.65 if plan.family_in_dec else 1.0)
    # 仲間の候補1人が「やる」と言う割合。根っこ：南は70人に会って1人（社長の右腕の場合）。売上の3割を渡す営業の仲間は、もう少しやさしいと置く
    partner_p = d("partner", 1 / 40, 1 / 12)
    group_p1 = u(0.05, 0.15)    # 団体・市が「まとめて払う」と言う割合（問い合わせが出た会社が1社）
    group_p2 = u(0.10, 0.30)    # 同（2社以上）
    execq = rnd.lognormvariate(0, 0.35)   # 大きくする時の腕（回ごとにちがう）
    # 遠い年の作り方は「やれば必ず効く」とは置かない。効く世界かどうかを毎回引く。
    # 「全部の客が上の商品に上がる」世界は 15〜40％（根っこ：26年12月は月3万円でも全員が「高い」と言った）
    up_ok = plan.all_up and R() < d("up", 0.15, 0.40)
    # 団体が会員に広めてくれる業種の割合は 20〜70％
    chan = d("chan", 0.20, 0.70) if plan.assoc_channel else 0.0

    # ====== 1段目：2027年1月〜2028年12月（月ごと） ======
    warm = 0
    free = []           # 無料の会社：[入った月, 問い合わせ(None/True/False), 見直しずみ]
    paying = 0          # 月2万円を払う会社
    paying5 = 0         # 月5万円を払う会社
    proven = 0          # 問い合わせが出た会社の数
    group = 0           # 団体・市のまとめ払い（1つで5社ぶん）
    group_tried = -99
    tier5 = False       # 月5万円の商品が1社でも売れた
    tested5_2028 = False
    partner = False
    operator = False
    alive = True
    op_search_from = None
    m1 = False
    free_slots = plan.free_slots
    for t in range(1, 25):
        if R() < quit_h * (0.5 if paying + paying5 >= 3 else 1.0):
            alive = False
            break
        if not emp_ok and t % 3 == 0 and R() < emp_fix_q:
            emp_ok = True
        can_charge = emp_ok and t >= paid_from
        at_sea = R() < sea_frac
        k = sea_factor if at_sea else 1.0
        if t == assoc_month and assoc_intro:
            warm += rnd.randint(1, 4)
            if plan.assoc_broadcast and R() < 0.6:      # 団体が知らせを流してくれる割合（紹介してくれる団体のうち6割と置く）
                warm += rnd.randint(3, 10)
        # 仲間を探す
        meet = 0.0
        if not partner:
            if plan.partner_from_known and t >= 4:
                meet = 1.0 * k           # もう会う人の中で月1人に話す（新しい時間は少ない）
            if t >= 7:
                meet = max(meet, 2.0 * k)
            for _ in range(int(meet + R())):
                if R() < partner_p * (1.5 if proven else 1.0):
                    partner = True
        # 頼む（週1社）。7月からは人に会う時間に取られて半分（時間が月6時間のため）。仲間がいれば仲間が回る
        asks = 4.0 * plan.asks_per_week * k * (0.5 if (t >= 7 and not partner) else 1.0)
        if partner:
            asks += 8.0
        cap = 15 if not partner else 60
        for _ in range(int(asks + R())):
            if warm > 0:
                warm -= 1
                p = warm_p
            else:
                p = cold_p
            if len(free) < free_slots:
                if R() < p:
                    free.append([t, None, False])
            elif can_charge and paying + paying5 < cap:
                # 無料の枠が終わった後は、最初からお金をもらう。実績があれば半分、なければ1割の強さ
                if R() < p * (0.5 if proven else 0.1):
                    paying += 1
        # 無料の会社：入って2か月後に問い合わせを見る。0件なら、知り合いの船員に声をかけてもう1回
        for f in free:
            if f[1] is None and t >= f[0] + 2:
                f[1] = R() < inq_p
                if f[1]:
                    proven += 1
                    if plan.referral_ask and R() < 0.5:
                        warm += 1
            elif f[1] is False and not f[2] and t >= f[0] + 3:
                f[2] = True
                if R() < inq_p * 0.5 + 0.08:
                    f[1] = True
                    proven += 1
        # 6月から値段を言う
        if t >= 6 and can_charge:
            for f in free:
                if f[1] is not None and len(f) == 3 and t >= f[0] + 3:
                    f.append("asked")
                    if R() < (pay_yes if f[1] else pay_no):
                        paying += 1
        # 団体・市に、まとめて払う提案
        want_group = (t >= 4 and (proven >= 2 or t >= 14)) if plan.group_when_2 else (t >= 9)
        if want_group and group == 0 and can_charge and t - group_tried >= 12:
            group_tried = t
            gp = group_p2 if proven >= 2 else (group_p1 if proven == 1 else 0.02)
            if R() < gp:
                group = 1
        # 月5万円の商品
        if can_charge and paying > 0 and proven > 0:
            if plan.price5_dynamic and t >= 9:
                if R() < 0.25:                      # 3〜4か月に1回、払っている会社のどこかに出す
                    if R() < r5:
                        paying -= 1
                        paying5 += 1
                        tier5 = True
            elif (not plan.price5_dynamic) and t >= 13 and not tested5_2028:
                tested5_2028 = True
                if R() < r5:
                    paying -= 1
                    paying5 += 1
                    tier5 = True
        # やめる会社
        for _ in range(paying):
            if R() < churn_m:
                paying -= 1
        for _ in range(paying5):
            if R() < churn_m:
                paying5 -= 1
        if plan.operator_rule == "at5" and op_search_from is None and paying + paying5 + 5 * group >= 5:
            op_search_from = 2027 + (t - 1) // 12
        if t == 12:
            m1 = paying + paying5 + 5 * group >= 5

    res = {"m1": m1, "y2029": False, "y2032": False, "y2036": False, "y2041": False,
           "tier5_28": tier5, "op_29": False, "alive28": alive, "up_ok": up_ok}
    if not alive:
        return res

    # ====== 2段目：2029年〜2041年（年ごと） ======
    n2 = float(paying)
    n5 = float(paying5)
    rev_group = 120.0 * group
    A_top = 60.0                  # 1社が年に払うお金のいちばん上の商品（万円）
    churn_y = 1 - (1 - churn_m) ** 12
    # 取れる会社の上限。根っこ：内航船 2,691者。港・造船・漁業は未確認（5,000と置く）。トラック約5万7千、建設 約48万4千
    caps = [2691 * u(0.10, 0.30), 5000 * u(0.10, 0.30), 57459 * u(0.03, 0.10), 483700 * u(0.01, 0.03)]
    if plan.more_industries:
        # 未確認の置き数字：介護の事業所・製造の会社を、それぞれ20万と置き、その1〜3％
        caps += [200000 * u(0.01, 0.03), 200000 * u(0.01, 0.03)]
    opened = 1
    capital = 0
    fulltime = False
    last_g = 1.0
    big_years = 0
    D0 = u(15, 40)                # 月2万円の商品を1社取るのにかかるお金（万円）
    s_self = u(0.25, 0.45)        # 自分のもうけだけで広げる時、売上のうち客を取るのに回せる割合
    rev = n2 * 24 + n5 * 60 + rev_group
    if plan.operator_rule == "2031":
        op_search_from = 2030
    for y in range(2029, 2042):
        if not operator and not fulltime:
            if R() < 1 - (1 - quit_h * (0.5 if n2 + n5 >= 3 else 1.0)) ** 12:
                return res        # 本人が止まり、代わりの人もいない
        if R() < 0.02:
            return res            # 法律が変わる・大きな事故など
        # 人
        if not partner and R() < 1 - (1 - partner_p * 1.5) ** (12 * (1 - sea_frac * (1 - sea_factor))):
            partner = True
        if not operator and op_search_from is not None and y >= op_search_from:
            base = u(0.35, 0.60) if rev >= 1000 else u(0.15, 0.35) * (1.0 if n2 + n5 >= 5 else 0.5)
            if R() < base:
                operator = True
        if not fulltime and rev >= 800:
            fulltime = True       # もうけ月40万円が続けば、本人が船を降りて毎日動ける（戦略.md の基準）
        lead = operator or fulltime
        # 値段の段
        if not tier5 and (lead or partner) and R() < u(0.15, 0.30):
            tier5 = True
        if tier5 and lead and A_top < 100 and R() < u(0.15, 0.35):
            A_top = 100.0
        # となりの業種
        if lead and opened < len(caps) and n2 + n5 >= 5 * opened and R() < u(0.25, 0.50):
            opened += 1
        cap_total = sum(caps[:opened])
        n = n2 + n5
        if not lead:
            # 本人と仲間だけ：手で取れる数まで
            add = (2.0 + 0.1 * n) if not partner else u(10, 30)
            hard = 15 if not partner else 60
            n_new = min(hard, n * (1 - churn_y) + add)
            share5 = (u(0.2, 0.5) if tier5 else 0.0)
            n5 = n_new * share5
            n2 = n_new - n5
            A5 = 60.0
        else:
            # 毎日動く人がいる：売上の一部を「客を取るお金」に回して広げる。
            # 1社を取るのにかかるお金 D（万円）。値段が高い商品ほど取りにくい。腕がよいほど安い。
            # 根っこ薄い：小さい会社むけの月ぎめの商売では「取るお金を1年〜1年半で取り返す」のがふつう、と置いた。
            share5 = ((u(0.6, 0.9) if up_ok else u(0.3, 0.6)) if tier5 else 0.0)
            A5 = A_top if tier5 else 60.0
            A = 24 * (1 - share5) + A5 * share5
            D = D0 * (A / 24.0) ** 0.5 / execq * (1 - 0.4 * chan)
            back_months = D / (A * 0.8 / 12.0)          # 取るお金を取り返すまでの月数
            s = u(1.0, 1.8) if capital > 0 else s_self  # 外からお金が入っている間は、売上より多く使える
            g = 1 + s * 12.0 / back_months - churn_y * (0.85 if plan.all_up else 0.7)   # 上げると、やめる会社は少しふえる
            if R() < 0.25:
                g = 1 + (g - 1) * 0.5                   # 悪い年（人が辞める、競争相手、不景気）
            if rev >= 10000:
                big_years += 1
                g = 1 + (g - 1) * 0.92 ** big_years     # 大きくなるほど、同じ速さでは伸びにくい（根っこ薄い）
            g *= max(0.0, 1 - n / cap_total) ** 0.5 if cap_total > 0 else 0   # 取れる会社が残り少ないと遅くなる
            g = max(0.7, min(2.5 if capital > 0 else 1.8, g))
            n_new = max(n * g, n * (1 - churn_y) + (u(10, 30) if partner else u(3, 10))) if n < 60 else n * g
            n_new = min(n_new, cap_total)
            n5 = n_new * share5
            n2 = n_new - n5
            last_g = n_new / n if n > 0 else 1.0
            if capital > 0:
                capital -= 1
                if capital == 0 and last_g >= 1.6 and R() < u(0.40, 0.70):
                    capital = 2                          # うまく伸びていれば、次のお金も入る
            elif rev >= (300 if plan.capital_early else 1000) and last_g >= 1.3 and R() < u(0.10, 0.30):
                capital = 2                              # 外からお金が入る（2年ぶん速くなる）
        if rev_group and R() < 0.25:
            rev_group = 0.0
        rev = n2 * 24 + n5 * A5 + rev_group
        if y == 2029:
            res["y2029"] = rev >= 1000
            res["op_29"] = operator or fulltime
        elif y == 2032:
            res["y2032"] = rev >= 10000
        elif y == 2036:
            res["y2036"] = rev >= 100000
        elif y == 2041:
            res["y2041"] = rev >= 1000000
    return res


def batch(args):
    plan, n, seed = args
    rnd = random.Random(seed)
    keys = ["m1", "y2029", "y2032", "y2036", "y2041", "tier5_28", "op_29", "alive28"]
    c = dict.fromkeys(keys, 0)
    c["m1_and_41"] = 0
    c["gate3"] = 0
    c["gate3_and_41"] = 0
    c["y32_and_41"] = 0
    c["y36_and_41"] = 0
    c["y32up"] = 0
    c["y32up_and_41"] = 0
    for _ in range(n):
        r = one_run(plan, rnd)
        for k in keys:
            c[k] += r[k]
        if r["m1"] and r["y2041"]:
            c["m1_and_41"] += 1
        if r["y2032"] and r["y2041"]:
            c["y32_and_41"] += 1
        if r["y2036"] and r["y2041"]:
            c["y36_and_41"] += 1
        if r["y2032"] and r["up_ok"]:
            c["y32up"] += 1
            if r["y2041"]:
                c["y32up_and_41"] += 1
        if r["m1"] and r["tier5_28"] and r["op_29"]:
            c["gate3"] += 1
            if r["y2041"]:
                c["gate3_and_41"] += 1
    return c


def run(plan, n, pool, workers=4):
    parts = pool.map(batch, [(plan, n // workers, 1000 + i) for i in range(workers)])
    tot = {k: sum(p[k] for p in parts) for k in parts[0]}
    tot["n"] = (n // workers) * workers
    return tot


BASE = Plan("今のマンダラ（12/10）")
NEAR = [
    ("emp_second_road", True, "勤め先がだめな時の2本目の道を先に用意"),
    ("photo_second_road", True, "船内の写真がだめでも作れる絵を先に用意"),
    ("family_in_dec", True, "家族と上限を12月中に決める"),
    ("sea_prep", True, "船に乗る前に文をまとめて作り、予約で出す"),
    ("asks_per_week", 2.0, "頼む会社を週1社から週2社に"),
    ("free_slots", 6, "無料の会社を3社から6社に"),
    ("assoc_broadcast", True, "団体に、会員みんなへ無料の知らせを流してもらう"),
    ("referral_ask", True, "問い合わせが出た社長に、次の1社を教えてもらう"),
    ("price5_dynamic", True, "月5万円の商品を27年から、払う会社の全部に出す"),
    ("operator_rule", "at5", "毎日動く人を、払う会社が5社の時から探す"),
    ("partner_from_known", True, "営業の仲間を、もう会う人の中から4月に探し始める"),
]
DROPPED = [
    ("group_when_2", True, "団体・市への提案を、問い合わせが2社で出るまで待つ"),
]
FAR = [
    ("all_up", True, "全部の客を1年のうちに上の商品へ上げる作り"),
    ("assoc_channel", True, "どの業種でも先に団体と組む"),
    ("capital_early", True, "3つそろったら、すぐ外のお金を探す"),
    ("more_industries", True, "介護・製造などへも広げる"),
]


def pct(a, b):
    return "—" if b == 0 else f"{100.0 * a / b:.2f}%"


def line(name, t):
    print(f"| {name} | {pct(t['m1'], t['n'])} | {pct(t['y2029'], t['n'])} | {pct(t['y2032'], t['n'])} | {pct(t['y2036'], t['n'])} | {100.0 * t['y2041'] / t['n']:.3f}% ({t['y2041']}回) |")


def detail(name, t):
    print(f"{name}：28年末まで続いている {pct(t['alive28'], t['n'])}／28年末までに月5万円が1社で売れた {pct(t['tier5_28'], t['n'])}／29年に毎日動く人がいる {pct(t['op_29'], t['n'])}")
    print(f"　27年12月に5社そろった回のうち、100億に届いた割合 {pct(t['m1_and_41'], t['m1'])}")
    print(f"　32年に1億に届いた回のうち、100億に届いた割合 {pct(t['y32_and_41'], t['y2032'])}")
    print(f"　32年に1億に届き、客が上の商品に上がる世界だった回のうち、100億に届いた割合 {pct(t['y32up_and_41'], t['y32up'])}")
    print(f"　36年に10億に届いた回のうち、100億に届いた割合 {pct(t['y36_and_41'], t['y2036'])}")
    print(f"　「5社・月5万円・毎日動く人」の3つが29年までにそろった回（{pct(t['gate3'], t['n'])}）のうち、100億に届いた割合 {pct(t['gate3_and_41'], t['gate3'])}")


if __name__ == "__main__":
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 400000
    head = "| 案 | 27年12月 払う5社 | 29年 1,000万 | 32年 1億 | 36年 10億 | 41年 100億 |\n|---|---|---|---|---|---|"
    with Pool(4) as pool:
        base = run(BASE, n, pool)
        near = BASE
        for k, v, _ in NEAR:
            near = replace(near, **{k: v})
        near = replace(near, name="近い年の直し（11こ）")
        t_near = run(near, n, pool)
        far = near
        for k, v, _ in FAR:
            far = replace(far, **{k: v})
        t_far = run(far, n, pool)
        print(f"回数：1つの案につき {base['n']:,} 回\n")
        print("## 1. 前と後\n" + head)
        line(BASE.name, base)
        line("近い年の直し（11こ）を入れた", t_near)
        line("遠い年の作り方（4つ）も入れた", t_far)
        print()
        detail(BASE.name, base)
        detail("近い年の直し", t_near)
        detail("遠い年も入れた", t_far)
        print("\n## 2. 近い年の直しを1つずつ入れた時（今のマンダラに足す）\n" + head)
        for k, v, label in NEAR + DROPPED:
            line("＋" + label, run(replace(BASE, **{k: v}), n, pool))
        print("\n## 3. 遠い年の作り方を1つずつ入れた時（近い年の直しに足す）\n" + head)
        for k, v, label in FAR:
            line("＋" + label, run(replace(near, **{k: v}), n, pool))
        print("\n## 4. 入れない事にした1つ（近い年の直しに足すとどうなるか）\n" + head)
        for k, v, label in DROPPED:
            line("＋" + label, run(replace(near, **{k: v}), n, pool))
