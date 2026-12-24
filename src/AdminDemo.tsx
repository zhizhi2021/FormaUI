import { Activity, useState, type ReactNode } from "react";
import {
  AuditLogsModule,
  CampaignsModule,
  OrganizationModule,
} from "./AdminExtraModules";
import {
  FlatSidebarNav,
  SculptedBreadcrumb,
  FlatCommandPalette,
  SegmentedControl,
  FlatDrawer,
  SculptedNotificationCenter,
  PillButton,
  FlatModal,
  FlatToastViewport,
  useFormaToast,
  useFormaTheme,
  NotchCard,
  LiquidBridgeCard,
  PillBarChart,
  SculptedSparklineCard,
  SegmentedRingCard,
  SculptedRadialBar,
  SculptedTimeline,
  FlatAvatar,
  SculptedAvatarStack,
  FlatInput,
  FlatSelect,
  FlatMultiSelect,
  FlatPasswordInput,
  FlatFilterBar,
  FlatDataTable,
  StatusBadge,
  FlatConfirmDialog,
  FlatTransfer,
  SculptedKanbanLane,
  FlatImageLightbox,
  SculptedFileDropzone,
  FlatTextarea,
  SculptedMetricBar,
  FlatProgressBar,
  SculptedDateRange,
  FlatAlertBanner,
  FolderTabsCard,
  FlatTimePicker,
  FlatColorPicker,
  SculptedSwitch,
  SculptedRadioGroup,
  FlatSlider,
  FlatBackToTop, FORMA_PALETTE, FormaIllustration,
  type AttachedFile, type FormaIllustrationName, type KanbanCardItem, type NotificationItem,
} from "./components/forma";

const panel = "min-w-0 rounded-card-xl bg-surface p-5 sm:p-7";
const caption = "font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-3";
const heading = "text-lg font-semibold tracking-tight";
const stack = "grid min-w-0 gap-5";
const tool = "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors ease-atelier hover:bg-surface-2 hover:text-ink";

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>;
}

const modules = [
  { id: "workbench", label: "工作台", group: "工作区", icon: <Icon d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/> },
  { id: "users", label: "用户与权限", group: "业务中心", icon: <Icon d="M3 21a7 7 0 0 1 14 0M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 4 0 7m1 4q4 1 4 6"/> },
  { id: "organization", label: "组织架构", group: "业务中心", icon: <Icon d="M12 3v6M5 21v-4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M9 3h6v4H9zM3 17h4v4H3zM17 17h4v4h-4z"/> },
  { id: "campaigns", label: "营销与激励", group: "业务中心", icon: <Icon d="M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zm0 0h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/> },
  { id: "content", label: "内容与资产", group: "业务中心", icon: <Icon d="M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM3 11h18"/> },
  { id: "orders", label: "订单与财务", group: "业务中心", icon: <Icon d="M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6m-6 5h4"/> },
  { id: "audit", label: "审计日志", group: "系统治理", icon: <Icon d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4"/> },
  { id: "settings", label: "系统设置", group: "系统治理", icon: <Icon d="M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0"/> },
] as const;
type Section = typeof modules[number]["id"];

const PAGE_ILLUSTRATION: Record<Section, FormaIllustrationName> = {
  workbench: "analytics-tower",
  users: "identity-shield",
  organization: "cloud-cluster",
  campaigns: "pipeline-rocket",
  content: "document-stack",
  orders: "ledger-vault",
  audit: "status-radar",
  settings: "control-cubes",
};

function Illustration({ page }: { page: Section }) {
  return <FormaIllustration name={PAGE_ILLUSTRATION[page]} className="max-w-44" />;
}

function Hero({ page, title, children }: {page: Section; title: string; children: ReactNode}) {
  return <section className={panel+" flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-2"}>
    <div className="min-w-0 space-y-4">
      <p className={caption}>Forma Admin / {page}</p>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      {children}
    </div>
    <div className="w-32 self-end sm:w-1/3 sm:max-w-44 sm:self-auto shrink-0"><Illustration page={page}/></div>
  </section>;
}

const points = (values: number[], suffix: string) => values.map((value,i)=>({label: (i+1)+suffix, value}));
const channels = ["官网直销","合作伙伴","应用市场"];
const money = (value: number) => "¥"+value.toLocaleString("zh-CN");

function Workbench({ openOrders }: {openOrders: () => void}) {
  return <div className={stack}>
    <div className="grid min-w-0 gap-5 xl:grid-cols-2">
      <NotchCard onActionClick={openOrders} actionLabel="查看订单流水" className="min-w-0 flex flex-col justify-between gap-4 sm:flex-row sm:items-center sm:gap-2">
        <div className="min-w-0 space-y-4 pr-16 sm:pr-0">
          <h1 className={caption}>工作台 / 今日订单</h1>
          <div className="flex flex-wrap items-center gap-2">
            <strong className="text-4xl font-semibold tracking-tight tabular-nums">1,286</strong>
            <StatusBadge tone="ok">↑ 12.4%</StatusBadge>
          </div>
          <p className="text-sm text-ink-2">成交额 · ¥ 86,420</p>
          <PillButton size="sm" variant="secondary" onClick={openOrders}>查看流水 ↗</PillButton>
        </div>
        <div className="w-36 shrink-0 self-end sm:mt-7 sm:w-[38%] sm:max-w-44 sm:self-auto"><Illustration page="workbench"/></div>
      </NotchCard>
      <LiquidBridgeCard className="min-w-0" left={<>
        <p className={caption}>月度营收 / CNY</p>
        <strong className="my-5 text-3xl font-semibold tracking-tight">¥ 128.6 万</strong>
        <div><StatusBadge tone="ok">环比 +8.2%</StatusBadge></div>
      </>} right={<>
        <p className="text-xs font-medium">季度回款目标</p>
        <strong className="my-5 text-3xl font-semibold">76.5%</strong>
        <div className="space-y-2 text-xs">
          <div className="h-1.5 rounded-full bg-accent-fg/25"><div className="h-full w-[76.5%] rounded-full bg-accent-fg"/></div>
          <p>306 万 / 400 万</p>
        </div>
      </>}/>
    </div>
    <div className="grid min-w-0 gap-5 xl:grid-cols-2">
      <PillBarChart className="min-w-0" title="订单走势" unit="单" weeklyLabel="周" monthlyLabel="月"
        weekly={points([862,1060,905,1193,1012,1144,1286],"日")}
        monthly={points([18600,16300,21900,21400,25200,29800,26400,32100,30900,34600,36200,38160],"月")}/>
      <SculptedSparklineCard className="min-w-0" eyebrow="Engagement" title="日活留存" unit="%" series={[
        {id:"week",label:"7D",points:points([62,68,65,72,69,76,78],"日")},
        {id:"month",label:"30D",points:points([52,56,57,53,59,62,59,58,64,65,60,66,64,61,65,69,66,70,74,68,71,69,73,62,68,65,72,69,76,78],"日")}
      ]}/>
    </div>
    <div className="grid min-w-0 gap-5 xl:grid-cols-2 min-[1500px]:grid-cols-3">
      <SegmentedRingCard className="min-w-0" title="渠道转化占比" centerLabel="转化订单" unit="单"
        segments={channels.map((label,i)=>({id:label,label,value:[692,376,218][i],colorClass:["stroke-accent","stroke-ok","stroke-ink-3"][i]}))}/>
      <SculptedRadialBar className="min-w-0" title="部门 KPI 达标率" eyebrow="Performance" centerLabel="平均达标率"
        items={["销售部","运营部","客户成功部"].map((label,i)=>({id:label,label,value:[92,85,76][i]}))}/>
      <section className={panel+" xl:col-span-2 min-[1500px]:col-span-1"}>
        <h2 className={heading+" mb-5"}>待办审批动态</h2>
        <SculptedTimeline entries={[
          {id:"budget",title:"华东渠道预算追加",time:"10:42",badge:"待审批",tone:"warn",description:"周琪申请追加 ¥12,000"},
          {id:"access",title:"财务报表导出权限",time:"09:35",badge:"待复核",tone:"accent"},
          {id:"release",title:"新版服务公告",time:"昨天",badge:"已通过",tone:"ok"}
        ]}/>
      </section>
    </div>
  </div>;
}

const roles = ["管理员","运营","财务","访客"];
const teams = ["总部","华东区","华南区","海外业务"];
const permissions = ["查看报表","成员管理","编辑内容","发布审批","订单查询","财务导出"];
const options = (values: string[]) => values.map(value => ({value, label:value}));
const accessByRole: Record<string,string[]> = {
  管理员: permissions, 运营: ["查看报表","编辑内容","订单查询"],
  财务: ["查看报表","订单查询","财务导出"], 访客: ["查看报表"]
};
type Member = {id:string; name:string; email:string; role:string; teams:string[]; active:boolean; note?:string};
const initialMembers: Member[] = ["林晓","周琪","陈远","沈瑜","方舟","宋宁","江川","程悦","顾言","吴彤","许文","李澄"].map((name,i)=>({
  id: "U"+(1024+i), name, email: "staff"+(1024+i)+"@forma.example",
  role: roles[i%4], teams: [teams[(i*3)%4]], active: i%5!==3,
  note: i===0 ? "负责全站系统治理与核心权限审批。" : ""
}));
type Notify = (title: string) => void;
const tableStyle = "min-w-0 max-sm:[&_table]:min-w-0! max-sm:[&_th]:px-1! max-sm:[&_td]:px-1! max-sm:[&_td]:text-xs";

function MemberForm({ members, add }: {members: Member[]; add: (member: Member)=>void}) {
  const [role,setRole] = useState(roles[1]);
  const [groups,setGroups] = useState<string[]>([]);
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  return <form className="grid gap-4" onSubmit={e=>{
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    const email = String(data.get("email")).trim().toLowerCase();
    if (!name) return setError("请输入成员姓名");
    if (members.some(m=>m.email===email)) return setError("该邮箱已存在");
    if (!groups.length) return setError("请至少选择一个组织");
    if (password.length<8) return setError("初始密码至少需要 8 位");
    add({id:"U"+(1024+members.length),name,email,role,teams:groups,active:true});
  }}>
    <FlatInput label="成员姓名" name="name" required maxLength={24}/>
    <FlatInput label="工作邮箱" name="email" type="email" required maxLength={80}/>
    <FlatSelect label="角色" options={options(roles)} value={role} onChange={setRole}/>
    <FlatMultiSelect label="所属组织" options={options(teams)} values={groups} onChange={setGroups}/>
    <FlatPasswordInput label="初始密码" value={password} onChange={setPassword} showStrength hint="仅演示校验，不保存密码。请勿使用真实密码。"/>
    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    <PillButton type="submit">新增成员</PillButton>
  </form>;
}

function Users({ members, create, toggle, update, notify }: {
  members: Member[]; create: ()=>void; toggle: (id:string)=>void; update: (next:Member)=>void; notify: Notify;
}) {
  const [search,setSearch] = useState("");
  const [filters,setFilters] = useState<Record<string,string>>({});
  const [inspectOpen,setInspectOpen] = useState(false);
  const [editDraft,setEditDraft] = useState<Member | null>(null);
  const [editError,setEditError] = useState("");
  const [confirm,setConfirm] = useState<Member>();
  const [role,setRole] = useState(roles[1]);
  const [access,setAccess] = useState(accessByRole);
  const [page,setPage] = useState(1);
  const openInspect = (m: Member) => {
    setEditDraft({ ...m, teams: [...m.teams], note: m.note ?? "" });
    setEditError("");
    setInspectOpen(true);
  };
  const saveInspect = () => {
    if (!editDraft) return;
    const name = editDraft.name.trim();
    const email = editDraft.email.trim().toLowerCase();
    if (!name) return setEditError("请输入成员姓名");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setEditError("请输入有效的工作邮箱");
    if (members.some(m=>m.id!==editDraft.id && m.email===email)) return setEditError("该邮箱已被其他成员使用");
    if (!editDraft.teams.length) return setEditError("请至少选择一个所属组织");
    update({ ...editDraft, name, email });
    setInspectOpen(false);
    setEditError("");
  };
  const status = (m:Member)=>m.active?"启用":"停用";
  const matches = (key:string,value:string)=>!filters[key] || filters[key]==="all" || filters[key]===value;
  const rows = members.filter(m=> matches("role",m.role) && matches("status",status(m)) &&
    [m.name,m.id,m.email].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  function reset() {
    setSearch("");
    setFilters({});
    setPage(1);
  }
  return <div className={stack}>
    <Hero page="users" title={members.length+" 位成员"}>
      <SculptedAvatarStack max={4} size="sm" items={members.filter(m=>m.active).map(m=>({...m,initials:m.name.slice(0,1)}))}/>
      <PillButton size="sm" onClick={()=>{reset();create()}}>新增成员</PillButton>
    </Hero>
    <FlatFilterBar title="成员目录" eyebrow="Directory" searchPlaceholder="姓名、邮箱或编号"
      searchValue={search} onSearchChange={value=>{setSearch(value);setPage(1)}}
      selected={filters} resultCount={rows.length} totalCount={members.length}
      onReset={reset} onSelectFacet={(id,value)=>{setFilters({...filters,[id]:value});setPage(1)}}
      facets={[
        {id:"role",label:"角色",options:[{value:"all",label:"全部角色"},...options(roles)]},
        {id:"status",label:"状态",options:[{value:"all",label:"全部状态"},...options(["启用","停用"])]}
      ]} className="min-w-0 max-sm:p-4!">
      <FlatDataTable ariaLabel="成员目录" className={tableStyle} rows={rows} pageSize={5} page={page} onPageChange={setPage}
        columns={[
          {key:"name",label:"姓名",sortable:true,sortValue:m=>m.name,render:m=>
            <button type="button" className="block max-w-20 cursor-pointer truncate font-semibold text-accent hover:underline sm:max-w-40" onClick={()=>openInspect(m)}>{m.name}</button>},
          {key:"email",label:"工作邮箱",className:"hidden lg:table-cell",render:m=><span className="block max-w-52 truncate">{m.email}</span>},
          {key:"role",label:"角色",sortable:true,sortValue:m=>m.role,render:m=>m.role},
          {key:"status",label:"状态",sortable:true,sortValue:status,render:m=><StatusBadge size="sm" tone={m.active?"ok":"neutral"}>{status(m)}</StatusBadge>},
          {key:"action",label:"操作",align:"right",render:m=>
            <button onClick={()=>setConfirm(m)} className={m.active?"cursor-pointer text-danger":"cursor-pointer text-accent"}>{m.active?"停用":"启用"}</button>}
        ]}/>
    </FlatFilterBar>
    <div className={panel+" space-y-4"}>
      <FlatSelect label="配置角色" options={options(roles)} value={role} onChange={setRole} className="max-w-xs"/>
      <FlatTransfer title={role+"权限分配"} sourceTitle="可选权限" targetTitle="已授权"
        items={permissions.map(label=>({id:label,label}))} targetIds={access[role]}
        onChange={ids=>{setAccess({...access,[role]:ids});notify(role+"权限已更新")}} className="p-0!"/>
    </div>
    <FlatDrawer
      title="编辑成员信息"
      subtitle={editDraft ? `${editDraft.id} · 实时修改并同步至成员目录` : undefined}
      open={inspectOpen}
      onClose={()=>setInspectOpen(false)}
      footer={editDraft && <>
        <PillButton size="sm" variant="secondary" onClick={()=>setInspectOpen(false)}>取消</PillButton>
        <PillButton size="sm" variant="primary" onClick={saveInspect}>保存修改</PillButton>
      </>}
    >
      {editDraft && (
        <div className="space-y-4">
          <div className="flex items-center gap-3.5 rounded-[22px] bg-bg p-4">
            <FlatAvatar
              name={editDraft.name || "?"}
              initials={(editDraft.name.trim() || "?").slice(0,1)}
              size="lg"
              tone={editDraft.active ? "accent" : "ink"}
              status={editDraft.active ? "online" : "offline"}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-base font-semibold tracking-tight text-ink">
                  {editDraft.name.trim() || "未命名成员"}
                </h3>
                <StatusBadge size="sm" tone={editDraft.active ? "ok" : "neutral"}>
                  {editDraft.active ? "启用" : "停用"}
                </StatusBadge>
              </div>
              <p className="mt-1 truncate font-mono text-xs text-ink-2">
                {editDraft.id} · {editDraft.role}
              </p>
            </div>
          </div>

          <FlatInput
            label="成员姓名"
            maxLength={24}
            value={editDraft.name}
            onChange={e=>{ setEditDraft({...editDraft, name:e.target.value}); if(editError) setEditError(""); }}
          />

          <FlatInput
            label="工作邮箱"
            type="email"
            maxLength={80}
            value={editDraft.email}
            onChange={e=>{ setEditDraft({...editDraft, email:e.target.value}); if(editError) setEditError(""); }}
          />

          <FlatSelect
            label="角色权限"
            options={options(roles)}
            value={editDraft.role}
            onChange={nextRole=>setEditDraft({...editDraft, role:nextRole})}
          />

          <FlatMultiSelect
            label="所属组织"
            options={options(teams)}
            values={editDraft.teams}
            onChange={nextTeams=>{ setEditDraft({...editDraft, teams:nextTeams}); if(editError) setEditError(""); }}
          />

          <div className="rounded-[20px] bg-bg px-4 py-3">
            <SculptedSwitch
              label="账号启用状态"
              description="关闭后将立即冻结该成员的工作区访问权限"
              checked={editDraft.active}
              onChange={nextActive=>setEditDraft({...editDraft, active:nextActive})}
            />
          </div>

          <FlatTextarea
            label="备注说明"
            rows={2}
            maxLength={120}
            showCount
            placeholder="填写职责范围或审批备注…"
            value={editDraft.note ?? ""}
            onChange={nextNote=>setEditDraft({...editDraft, note:nextNote})}
          />

          <div className="space-y-2.5 rounded-[22px] bg-bg p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                Effective Permissions
              </span>
              <span className="font-mono text-[10px] text-ink-3 tabular-nums">
                {editDraft.active ? `${access[editDraft.role].length} 项权限` : "已冻结"}
              </span>
            </div>
            {editDraft.active && access[editDraft.role].length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {access[editDraft.role].map(perm=>(
                  <span key={perm} className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink">
                    {perm}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-3">该成员当前处于停用状态，无有效访问权限。</p>
            )}
          </div>

          {editError && (
            <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger">
              {editError}
            </p>
          )}
        </div>
      )}
    </FlatDrawer>
    <FlatConfirmDialog open={!!confirm} title={(confirm?.active?"停用":"启用")+"成员"}
      description={confirm?.name+(confirm?.active?" 将无法访问工作区。":" 将恢复角色权限。")}
      tone={confirm?.active?"danger":"accent"} onClose={()=>setConfirm(undefined)}
      onConfirm={()=>{if(confirm) toggle(confirm.id);setConfirm(undefined)}}/>
  </div>;
}

const initialCards: KanbanCardItem[] = [
  {id:"1",laneId:"draft",title:"冬季产品更新日志",tag:"公告",assignee:"林晓"},
  {id:"2",laneId:"review",title:"合作伙伴入驻指南",tag:"帮助中心",assignee:"周琪"},
  {id:"3",laneId:"live",title:"服务可用性报告",tag:"月报",assignee:"陈远"},
];
function Content({ cards, move, save, files, setFiles }: {
  cards: KanbanCardItem[]; move:(id:string,lane:string)=>void; save:(body:string)=>void;
  files:AttachedFile[]; setFiles:(files:AttachedFile[])=>void;
}) {
  const [text,setText] = useState("");
  return <div className={stack}>
    <Hero page="content" title="内容与资产">
      <p className="text-sm text-ink-2">{cards.length} 篇内容 · {cards.filter(c=>c.laneId==="review").length} 篇待审核</p>
      <StatusBadge tone="accent">{files.length} 个附件</StatusBadge>
    </Hero>
    <SculptedKanbanLane title="发布流程" eyebrow="Editorial" lanes={[
      {id:"draft",title:"草稿"},{id:"review",title:"待审核",tone:"warn"},{id:"live",title:"已发布",tone:"ok"}
    ]} cards={cards} onMoveCard={move} className="min-w-0 break-all"/>
    <FlatImageLightbox title="媒体素材库" eyebrow="Forma / SVG" items={modules.map(m=>({
      id:m.id,title:m.label,caption:"等距插画 · "+m.id,
      preview:<div className="grid h-full w-full place-items-center bg-surface-2 p-4"><Illustration page={m.id}/></div>
    }))}/>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className={panel+" space-y-4"}>
        <FlatTextarea label="公告草稿" value={text} onChange={setText} rows={5} placeholder="输入公告正文…" maxLength={500} showCount/>
        <PillButton disabled={!text.trim()} onClick={()=>{save(text.trim());setText("")}}>保存草稿</PillButton>
      </section>
      <SculptedFileDropzone title="上传新附件" hint="仅在本次演示中保留文件信息" files={files} onChange={setFiles} multiple/>
    </div>
  </div>;
}

function dateKey(daysAgo:number) {
  const date = new Date();
  date.setDate(date.getDate()-daysAgo);
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
}
const orders = Array.from({length:90},(_,i)=>({
  id:"FO-"+(86240-i),date:dateKey(i),channel:channels[(i%7)%3],
  client:["海川科技","青禾设计","云图数据","星原制造","木棉咨询"][i%5],
  amount: [12800,6400,3200,16800,7200,24800,9600][i%7], paid:i%5!==2
}));

function Orders() {
  const [range,setRange] = useState<[string,string]>([dateKey(29),dateKey(0)]);
  const rows = orders.filter(o=>o.date>=range[0] && o.date<=range[1]);
  const sum = (list:typeof orders)=>list.reduce((total,o)=>total+o.amount,0);
  const total = sum(rows);
  const paid = sum(rows.filter(o=>o.paid));
  return <div className={stack}>
    <div className="grid min-w-0 gap-5 xl:grid-cols-2">
      <Hero page="orders" title={money(total)}>
        <p className="text-sm text-ink-2">账期应收 · {rows.length} 笔订单</p>
        <FlatProgressBar label="回款完成度" value={total?Math.round(100*paid/total):0} tone="ok" showValue/>
        <p className="text-xs text-ink-2">已收 {money(paid)}</p>
      </Hero>
      {total ? <SculptedMetricBar className="min-w-0" title="收入渠道结构" subtitle="按账期订单金额统计" unit="元"
        segments={channels.map((label,i)=>({id:label,label,value:sum(rows.filter(o=>o.channel===label)),tone:(["accent","ok","warn"] as const)[i]}))}/>
        : <div className={panel}>该账期暂无收入数据</div>}
    </div>
    <div className="grid min-w-0 gap-5 min-[1350px]:grid-cols-[360px_minmax(0,1fr)]">
      <SculptedDateRange className="min-w-0" title="账期选择" eyebrow="Billing" value={range} onChange={setRange}/>
      <section className={panel+" space-y-4 max-sm:p-4"}>
        <h2 className={heading}>订单流水</h2>
        <p className="text-xs text-ink-2">{range.join(" 至 ")} · 仅展示近 90 天数据</p>
        <FlatDataTable key={range.join()} className={tableStyle} rows={rows} ariaLabel="订单流水" pageSize={6} columns={[
          {key:"id",label:"订单号",sortable:true,sortValue:o=>o.id,render:o=><div>{o.id}<p className="text-xs text-ink-3">{o.client}</p></div>},
          {key:"date",label:"日期",sortable:true,sortValue:o=>o.date,render:o=><><span className="max-sm:hidden">{o.date.slice(0,5)}</span>{o.date.slice(5)}</>},
          {key:"channel",label:"渠道",className:"hidden md:table-cell",render:o=>o.channel},
          {key:"amount",label:"金额",sortable:true,sortValue:o=>o.amount,render:o=>money(o.amount)},
          {key:"paid",label:"状态",align:"right",render:o=><StatusBadge size="sm" tone={o.paid?"ok":"warn"}>{o.paid?"已收":"待收"}</StatusBadge>}
        ]}/>
      </section>
    </div>
  </div>;
}

function Settings({ notify, accentColor }: {notify: Notify; accentColor: string}) {
  const [saved,setSaved] = useState({
    company:"星河数字科技",email:"ops@forma.example",time:"09:00",color:"",
    mfa:true,policy:"仅限组织成员",timeout:60,summary:true
  });
  const [draft,setDraft] = useState(saved);
  function update<K extends keyof typeof draft>(key:K,value:typeof draft[K]) {
    setDraft(current=>({...current,[key]:value}));
  }
  return <div className={stack}>
    <Hero page="settings" title="系统设置">
      <p className="break-all text-sm text-ink-2">{saved.company}</p>
      <StatusBadge tone="ok">运行正常</StatusBadge>
    </Hero>
    <FlatAlertBanner title="所有服务运行正常" tone="ok" description="演示配置仅在当前后台会话内保存。"/>
    <FolderTabsCard ariaLabel="系统设置" items={[
      {id:"profile",label:"基础信息",content:<div className={stack}>
        <FlatInput label="企业名称" maxLength={40} value={draft.company} onChange={e=>update("company",e.target.value)}/>
        <FlatInput label="管理邮箱" type="email" value={draft.email} onChange={e=>update("email",e.target.value)}/>
      </div>},
      {id:"security",label:"安全策略",content:<div className={stack}>
        <SculptedSwitch label="双重身份验证" checked={draft.mfa} onChange={v=>update("mfa",v)}/>
        <SculptedRadioGroup label="访问范围" options={options(["仅限组织成员","允许受邀访客"])}
          value={draft.policy} onChange={v=>update("policy",v)}/>
        <FlatSlider label="空闲退出时间" min={15} max={180} step={15} unit="分钟" value={draft.timeout} onChange={v=>update("timeout",v)}/>
      </div>},
      {id:"notice",label:"通知与外观",content:<div className={stack}>
        <SculptedSwitch label="发送每日摘要" checked={draft.summary} onChange={v=>update("summary",v)}/>
        {draft.summary && <FlatTimePicker label="发送时间" value={draft.time} onChange={v=>update("time",v)}/>}
        <FlatColorPicker label="通知邮件标识色" value={draft.color || accentColor}
          swatches={Object.values(FORMA_PALETTE).flatMap(p=>[p.light.accent,p.dark.accent])}
          onChange={v=>update("color",v)}/>
      </div>}
    ]}/>
    <div className="flex flex-wrap items-center gap-3">
      <PillButton onClick={()=>{
        if (!draft.company.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) {
          notify("请检查企业名称与管理邮箱");
          return;
        }
        setSaved(draft);
        notify("系统设置已保存");
      }}>保存设置</PillButton>
      <PillButton variant="secondary" onClick={()=>setDraft(saved)}>撤销更改</PillButton>
    </div>
  </div>;
}

const initialNotices: NotificationItem[] = [
  {id:"review",title:"内容待审核",body:"周琪提交了《合作伙伴入驻指南》。",time:"10:32",tone:"accent"},
  {id:"paid",title:"回款到账",body:"海川科技的 ¥12,800 已入账。",time:"09:20",tone:"ok"},
  {id:"report",title:"周报已生成",body:"上周订单与留存数据已完成汇总。",time:"昨天",read:true}
];

export default function AdminDemo({
  onOpenDashboard,
  onOpenAuth,
  onOpenGallery,
}: {
  onOpenDashboard?: () => void;
  onOpenAuth?: () => void;
  onOpenGallery?: () => void;
}) {
  const {accent,setAccent,theme,toggleTheme} = useFormaTheme();
  const {toasts,push,dismiss} = useFormaToast();
  const [page,setPage] = useState<Section>("workbench");
  const [overlay,setOverlay] = useState<"nav"|"notifications"|"search"|"create"|"member"|"draft"|null>(null);
  const [notices,setNotices] = useState(initialNotices);
  const [members,setMembers] = useState(initialMembers);
  const [cards,setCards] = useState(initialCards);
  const [files,setFiles] = useState<AttachedFile[]>([]);
  const [body,setBody] = useState("");
  const active = modules.find(m=>m.id===page)!;
  const close = ()=>setOverlay(null);
  const notify = (title:string)=>push({title,tone:"ok"});
  function navigate(id:string) {
    const target = modules.find(m=>m.id===id);
    if (target) setPage(target.id);
    close();
    window.scrollTo({top:0});
  }
  function save(text:string) {
    setCards(prev=>[{id:String(prev.length+1),title:text,laneId:"draft",tag:"公告",assignee:"我"},...prev]);
    notify("公告已保存到草稿");
  }
  const views = [
    {id:"dashboard",label:"云算力监控",open:onOpenDashboard},
    {id:"auth",label:"登录页",open:onOpenAuth},
    {id:"gallery",label:"109 组件画廊",open:onOpenGallery}
  ];
  const links = views.map(v=><PillButton key={v.id} size="sm" variant="ghost" disabled={!v.open} onClick={v.open}>{v.label}</PillButton>);
  const sidebar = <FlatSidebarNav brand="通用企业后台" className="bg-surface!" items={[...modules]} activeId={page} onChange={navigate}/>;
  const palette = <SegmentedControl ariaLabel="配色" options={[{label:"Glacier",value:"glacier"},{label:"Mono",value:"mono"}]}
    value={accent} onChange={setAccent} size="sm"/>;
  return <div className="min-h-dvh bg-bg text-ink">
    <div className="mx-auto max-w-[1680px] px-3 py-3 sm:px-6 sm:py-5">
      <header className="sticky top-3 z-30 mb-5 flex items-center gap-1 rounded-full border border-surface-3/65 bg-surface p-1.5 ring-[3px] ring-bg sm:gap-2 sm:pl-4">
        <button className={tool+" lg:hidden!"} aria-label="打开导航" onClick={()=>setOverlay("nav")}>
          <Icon d="M3 6h18M3 12h18M3 18h12"/>
        </button>
        <button aria-label="返回工作台" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-accent text-accent-fg" onClick={()=>navigate("workbench")}>
          <Icon d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>
        </button>
        <div className="mr-auto min-w-0">
          <div className="hidden sm:block">
            <SculptedBreadcrumb items={[{id:"home",label:"Forma Admin",onClick:()=>navigate("workbench")},{id:page,label:active.label}]}/>
          </div>
          <span className="block truncate text-xs font-semibold sm:hidden">{active.label}</span>
        </div>
        <div className="hidden xl:flex">{links}</div>
        <button aria-label="搜索命令" onClick={()=>setOverlay("search")}
          className="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-bg px-2.5 text-xs text-ink-2 hover:bg-surface-2">
          <Icon d="M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6"/>
          <span className="hidden md:block">搜索</span><kbd className="hidden font-mono md:block">⌘K</kbd>
        </button>
        <div className="hidden lg:block">{palette}</div>
        <button aria-label={theme==="light"?"切换深色":"切换浅色"} className={tool} onClick={toggleTheme}>
          <Icon d={theme==="light"?"M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z":"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"}/>
        </button>
        <button aria-label="通知中心" className={tool+" relative"} onClick={()=>setOverlay("notifications")}>
          <Icon d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4ZM10 20q2 3 4 0"/>
          {notices.some(n=>!n.read) && <span className="absolute top-1 right-1 size-2 rounded-full bg-danger"/>}
        </button>
        <PillButton size="sm" aria-label="新增记录" onClick={()=>setOverlay("create")}>
          <span aria-hidden="true">＋</span><span className="hidden sm:inline">新增记录</span>
        </PillButton>
      </header>
      <div className="flex items-start gap-5">
        <aside className="sticky top-24 hidden shrink-0 lg:block">{sidebar}</aside>
        <main className="min-w-0 flex-1 pb-12">
          {page==="workbench" && <div key="workbench" className="forma-panel-in"><Workbench openOrders={()=>navigate("orders")}/></div>}
          <Activity mode={page==="users"?"visible":"hidden"}>
            <div key={`users-${page==="users"}`} className={page==="users"?"forma-panel-in":undefined}>
              <Users
                members={members}
                create={()=>setOverlay("member")}
                notify={notify}
                toggle={id=>{
                  setMembers(prev=>prev.map(m=>m.id===id?{...m,active:!m.active}:m));
                  notify("成员状态已更新");
                }}
                update={next=>{
                  setMembers(prev=>prev.map(m=>m.id===next.id?next:m));
                  notify(`已更新 ${next.name} 的成员信息`);
                }}
              />
            </div>
          </Activity>
          <Activity mode={page==="organization"?"visible":"hidden"}>
            <div key={`organization-${page==="organization"}`} className={page==="organization"?"forma-panel-in":undefined}>
              <OrganizationModule notify={notify}/>
            </div>
          </Activity>
          <Activity mode={page==="campaigns"?"visible":"hidden"}>
            <div key={`campaigns-${page==="campaigns"}`} className={page==="campaigns"?"forma-panel-in":undefined}>
              <CampaignsModule notify={notify}/>
            </div>
          </Activity>
          <Activity mode={page==="content"?"visible":"hidden"}>
            <div key={`content-${page==="content"}`} className={page==="content"?"forma-panel-in":undefined}>
              <Content files={files} setFiles={setFiles} cards={cards} save={save}
                move={(id,laneId)=>setCards(prev=>prev.map(c=>c.id===id?{...c,laneId}:c))}/>
            </div>
          </Activity>
          <Activity mode={page==="orders"?"visible":"hidden"}>
            <div key={`orders-${page==="orders"}`} className={page==="orders"?"forma-panel-in":undefined}>
              <Orders/>
            </div>
          </Activity>
          <Activity mode={page==="audit"?"visible":"hidden"}>
            <div key={`audit-${page==="audit"}`} className={page==="audit"?"forma-panel-in":undefined}>
              <AuditLogsModule notify={notify}/>
            </div>
          </Activity>
          <Activity mode={page==="settings"?"visible":"hidden"}>
            <div key={`settings-${page==="settings"}`} className={page==="settings"?"forma-panel-in":undefined}>
              <Settings notify={notify} accentColor={FORMA_PALETTE[accent][theme].accent}/>
            </div>
          </Activity>
        </main>
      </div>
    </div>
    <FlatDrawer side="left" title="Forma Admin" open={overlay==="nav"} onClose={close}>
      <div className={stack}>{sidebar}{palette}<div className="flex flex-wrap">{links}</div></div>
    </FlatDrawer>
    <FlatDrawer title="通知中心" open={overlay==="notifications"} onClose={close}>
      <SculptedNotificationCenter items={notices}
        onToggleRead={id=>setNotices(notices.map(n=>n.id===id?{...n,read:!n.read}:n))}
        onRemove={id=>setNotices(notices.filter(n=>n.id!==id))}
        onMarkAllRead={()=>setNotices(notices.map(n=>({...n,read:true})))}/>
    </FlatDrawer>
    <FlatCommandPalette open={overlay==="search"} onOpen={()=>setOverlay("search")} onClose={close}
      enableShortcut={!overlay || overlay==="search"} commands={[
        ...modules.map(m=>({...m,onSelect:()=>navigate(m.id)})),
        {id:"new",label:"新增记录",group:"快捷操作",onSelect:()=>setOverlay("create")},
        ...views.flatMap(v=>v.open?[{id:v.id,label:v.label,onSelect:v.open,group:"切换视图"}]:[])
      ]}/>
    <FlatModal open={overlay==="create" || overlay==="member" || overlay==="draft"} onClose={close}
      title={overlay==="member"?"新增成员":overlay==="draft"?"新建公告":"新增记录"}>
      {overlay==="create" && <div className="grid gap-3">
        <PillButton onClick={()=>setOverlay("member")}>新增成员</PillButton>
        <PillButton variant="secondary" onClick={()=>setOverlay("draft")}>新建公告</PillButton>
      </div>}
      {overlay==="member" && <MemberForm members={members} add={member=>{
        setMembers([member,...members]);
        navigate("users");
        notify(member.name+" 已加入工作区");
      }}/>}
      {overlay==="draft" && <div className="grid gap-4">
        <FlatTextarea label="公告正文" value={body} onChange={setBody} maxLength={500} rows={5} showCount/>
        <PillButton disabled={!body.trim()} onClick={()=>{save(body.trim());setBody("");navigate("content")}}>保存草稿</PillButton>
      </div>}
    </FlatModal>
    <FlatBackToTop/>
    <FlatToastViewport toasts={toasts} onDismiss={dismiss}/>
  </div>;
}
