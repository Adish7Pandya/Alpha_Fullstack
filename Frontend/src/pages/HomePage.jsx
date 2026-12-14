import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../api.js";
import Alert from "../components/Alert.jsx";
import Button from "../components/Button.jsx";

const STORAGE_KEY = "snip:workspace-demo";

const seedLinks = (workspaceId, email) => [
  {
    id: "link-launch",
    workspaceId,
    title: "Product launch",
    destination: "https://example.com/product/launch",
    code: "launch",
    createdBy: email,
    createdAt: "2025-03-08",
    clicks: 1248,
    status: "active",
  },
  {
    id: "link-docs",
    workspaceId,
    title: "Getting started guide",
    destination: "https://example.com/docs/getting-started",
    code: "start-here",
    createdBy: email,
    createdAt: "2025-03-06",
    clicks: 836,
    status: "active",
  },
  {
    id: "link-webinar",
    workspaceId,
    title: "March webinar registration",
    destination: "https://example.com/events/march-webinar",
    code: "march-webinar",
    createdBy: email,
    createdAt: "2025-03-04",
    clicks: 519,
    status: "active",
  },
  {
    id: "link-report",
    workspaceId,
    title: "Quarterly report",
    destination: "https://example.com/resources/q1-report",
    code: "q1-report",
    createdBy: email,
    createdAt: "2025-02-28",
    clicks: 278,
    status: "active",
  },
  {
    id: "link-old-campaign",
    workspaceId,
    title: "Winter campaign",
    destination: "https://example.com/campaigns/winter",
    code: "winter",
    createdBy: email,
    createdAt: "2025-02-10",
    clicks: 190,
    status: "trash",
    deletedAt: "2025-03-01",
  },
];

function createInitialData(user) {
  const email = user.email || "you@example.com";
  const workspaceId = "workspace-product";
  return {
    workspaces: [
      { id: workspaceId, name: "Product", createdAt: "2025-02-12" },
      { id: "workspace-marketing", name: "Marketing", createdAt: "2025-02-18" },
    ],
    selectedWorkspace: workspaceId,
    links: [
      ...seedLinks(workspaceId, email),
      {
        id: "link-brand",
        workspaceId: "workspace-marketing",
        title: "Brand guidelines",
        destination: "https://example.com/brand",
        code: "brand-kit",
        createdBy: email,
        createdAt: "2025-02-24",
        clicks: 142,
        status: "active",
      },
    ],
    shares: [],
    people: [
      { id: "person-you", name: user.name || "You", email, role: normalizeRole(user.role) },
      { id: "person-maya", name: "Maya Chen", email: "maya@example.com", role: "coordinator" },
      { id: "person-jordan", name: "Jordan Lee", email: "jordan@example.com", role: "member" },
      { id: "person-alex", name: "Alex Morgan", email: "alex@example.com", role: "viewer" },
    ],
    invites: [],
  };
}

function normalizeRole(role = "member") {
  const value = String(role).toLowerCase();
  if (value.includes("admin")) return "admin";
  if (value.includes("coordinator")) return "coordinator";
  if (value.includes("viewer")) return "viewer";
  return "member";
}

function readData(user) {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    return createInitialData(user);
  }
  return createInitialData(user);
}

function Icon({ name, size = 18 }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" /></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
    share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.7 10.7 6.6-4.4m-6.6 8 6.6 4.4" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m4 4v7m6-7v7" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.9Z" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    qr: <><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM19 14v2m-5 5h2m4-4v4h-3" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 4 3 6-7" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5m-5 5V3" /></>,
    logout: <><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name] || paths.link}
    </svg>
  );
}

function shortUrl(code) {
  const base = import.meta.env.VITE_SHORT_LINK_BASE_URL || window.location.origin;
  return `${base.replace(/\/$/, "")}/${code}`;
}

function formatNumber(number) {
  return new Intl.NumberFormat().format(number || 0);
}

function initials(name = "You") {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [page, setPage] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [qr, setQr] = useState(null);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        setUser({ ...currentUser, role: normalizeRole(currentUser.role) });
        setData(readData(currentUser));
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 401) navigate("/login", { replace: true });
        else setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [navigate]);

  useEffect(() => {
    if (!data) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const role = user?.role || "member";
  const isAdmin = role === "admin";
  const canManageWorkspaces = isAdmin || role === "coordinator";
  const canCreateLinks = role !== "viewer";
  const canExportLinks = canManageWorkspaces || role === "viewer";
  const workspaces = data?.workspaces || [];
  const activeWorkspace = workspaces.find((workspace) => workspace.id === data?.selectedWorkspace) || workspaces[0];
  const workspaceLinks = (data?.links || []).filter((link) => link.workspaceId === activeWorkspace?.id);
  const activeLinks = workspaceLinks.filter((link) => link.status === "active");
  const visibleLinks = useMemo(() => {
    let list = (data?.links || []).filter((link) => link.status === "active");
    if (page !== "Shared with me" && activeWorkspace) list = list.filter((link) => link.workspaceId === activeWorkspace.id);
    if (page === "Shared with me") {
      const sharedIds = new Set((data?.shares || []).filter((share) => share.email === user?.email).map((share) => share.linkId));
      list = (data?.links || []).filter((link) => sharedIds.has(link.id) && link.status === "active");
    }
    if (statusFilter !== "all" && page === "Links") list = list.filter((link) => link.status === statusFilter);
    const term = query.trim().toLowerCase();
    if (term) list = list.filter((link) => `${link.title} ${link.destination} ${link.code}`.toLowerCase().includes(term));
    return list;
  }, [data, isAdmin, role, user, page, activeWorkspace, statusFilter, query]);
  const totalClicks = activeLinks.reduce((total, link) => total + link.clicks, 0);
  const chartBars = [34, 48, 39, 61, 43, 74, 52, 65, 81, 58, 92, 70, 56, 85, 67, 100, 72, 88, 62, 78, 95, 66, 83, 58];

  async function signOut() {
    setSigningOut(true);
    setError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
      setSigningOut(false);
    }
  }

  function updateData(updater) {
    setData((current) => typeof updater === "function" ? updater(current) : updater);
  }

  function showMessage(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3200);
  }

  function createLink(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const destination = String(form.get("destination") || "").trim();
    const title = String(form.get("title") || "").trim();
    const alias = String(form.get("alias") || "").trim().toLowerCase();
    let parsed;
    try {
      parsed = new URL(destination);
    } catch {
      setError("Enter a valid destination URL.");
      return;
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      setError("Links must use HTTP or HTTPS.");
      return;
    }
    if (alias && !/^[a-z0-9_-]{3,30}$/.test(alias)) {
      setError("Aliases must be 3–30 characters and use letters, numbers, hyphens, or underscores.");
      return;
    }
    if ((data.links || []).some((link) => link.code === alias && alias && link.id !== modal?.link?.id)) {
      setError("That custom alias is already in use.");
      return;
    }
    const code = alias || modal?.link?.code || Math.random().toString(36).slice(2, 8);
    if (modal?.type === "edit-link") {
      updateData((current) => ({
        ...current,
        links: current.links.map((item) => item.id === modal.link.id
          ? { ...item, title: title || parsed.hostname, destination, code, workspaceId: String(form.get("workspaceId") || activeWorkspace.id) }
          : item),
      }));
      setModal(null);
      setError("");
      showMessage("Link updated.");
      return;
    }
    const link = {
      id: `link-${Date.now()}`,
      workspaceId: String(form.get("workspaceId") || activeWorkspace.id),
      title: title || parsed.hostname,
      destination,
      code,
      createdBy: user.email,
      createdAt: new Date().toISOString().slice(0, 10),
      clicks: 0,
      status: "active",
    };
    updateData((current) => ({
      ...current,
      selectedWorkspace: link.workspaceId,
      links: [link, ...current.links],
    }));
    setModal(null);
    setError("");
    setPage("Links");
    showMessage("Your link is ready.");
  }

  function createWorkspace(event) {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("name")?.toString().trim();
    if (!name) return;
    const workspace = { id: `workspace-${Date.now()}`, name, createdAt: new Date().toISOString().slice(0, 10) };
    updateData((current) => ({ ...current, workspaces: [...current.workspaces, workspace], selectedWorkspace: workspace.id }));
    setModal(null);
    setPage("Overview");
    showMessage("Workspace created.");
  }

  function createInvite(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim().toLowerCase();
    const inviteRole = String(form.get("role") || "member");
    if (!email) return;
    if (data.people.some((person) => person.email === email) || data.invites.some((invite) => invite.email === email && invite.status === "Pending")) {
      setError("That email already has access or a pending invite.");
      return;
    }
    const invite = { id: `invite-${Date.now()}`, email, role: inviteRole, status: "Pending", sentAt: new Date().toISOString().slice(0, 10) };
    updateData((current) => ({ ...current, invites: [invite, ...current.invites] }));
    setModal(null);
    setError("");
    showMessage(`Invite prepared for ${email}. Connect the invite API to send it.`);
  }

  function createShare(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const linkId = String(form.get("linkId") || "");
    const email = String(form.get("email") || "").trim().toLowerCase();
    const expiresAt = String(form.get("expiresAt") || "");
    if (!data.people.some((person) => person.email === email && person.role === "viewer")) {
      setError("Choose an existing Viewer in your workspace.");
      return;
    }
    const share = { id: `share-${Date.now()}`, linkId, email, expiresAt };
    updateData((current) => ({ ...current, shares: [share, ...current.shares] }));
    setModal(null);
    setError("");
    showMessage("Link shared with the selected Viewer.");
  }

  function updateLink(linkId, updates) {
    updateData((current) => ({
      ...current,
      links: current.links.map((link) => link.id === linkId ? { ...link, ...updates } : link),
    }));
    setModal(null);
  }

  function exportCsv() {
    const rows = [["Title", "Short link", "Destination", "Clicks", "Created", "Status"]];
    visibleLinks.forEach((link) => rows.push([link.title, shortUrl(link.code), link.destination, link.clicks, link.createdAt, link.status]));
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "snip-links.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showMessage("Copied to clipboard.");
    } catch {
      setError("Clipboard access is unavailable in this browser.");
    }
  }

  async function openQr(link) {
    setQr({ link, png: "", svg: "", error: "" });
    try {
      const value = shortUrl(link.code);
      const [png, svg] = await Promise.all([
        QRCode.toDataURL(value, { width: 220, margin: 1, color: { dark: "#172554", light: "#ffffff" } }),
        QRCode.toString(value, { type: "svg", width: 220, margin: 1, color: { dark: "#172554", light: "#ffffff" } }),
      ]);
      setQr((current) => current?.link.id === link.id ? { ...current, png, svg } : current);
    } catch (qrError) {
      setQr((current) => current?.link.id === link.id ? { ...current, error: qrError.message } : current);
    }
  }

  if (loading) {
    return <main className="snip-loading"><span className="snip-spinner" /> Loading your workspace…</main>;
  }
  if (error && !user) {
    return <main className="snip-loading"><div className="snip-error-card"><h1>We couldn’t load your workspace</h1><p>{error}</p><Button onClick={() => window.location.reload()}>Try again</Button></div></main>;
  }
  if (!user || !data || !activeWorkspace) return null;

  const navItems = [
    { label: "Overview", icon: "home" },
    { label: "Links", icon: "link" },
    { label: "Workspaces", icon: "box" },
    ...(role === "viewer" ? [{ label: "Shared with me", icon: "share" }] : []),
    ...(role !== "viewer" ? [{ label: "Trash", icon: "trash", count: workspaceLinks.filter((link) => link.status === "trash").length }] : []),
    ...(isAdmin ? [{ label: "People", icon: "users" }, { label: "Settings", icon: "settings" }] : []),
  ];
  const titleMap = {
    Overview: activeWorkspace.name,
    Links: "Links",
    Workspaces: "Workspaces",
    "Shared with me": "Shared with me",
    Trash: "Trash",
    People: "People",
    Settings: "Settings",
  };

  return (
    <div className="snip-app">
      <aside className="snip-sidebar">
        <div className="snip-brand"><span className="snip-brand-mark">s/</span><span>snip</span></div>
        <div className="snip-workspace-picker">
          <div className="snip-workspace-avatar">{initials(activeWorkspace.name).slice(0, 1)}</div>
          <label>
            <span>WORKSPACE</span>
            <select
              aria-label="Select workspace"
              value={activeWorkspace.id}
              onChange={(event) => updateData((current) => ({ ...current, selectedWorkspace: event.target.value }))}
            >
              {workspaces.map((workspace) => <option value={workspace.id} key={workspace.id}>{workspace.name}</option>)}
            </select>
          </label>
          <Icon name="chevron" size={15} />
        </div>
        <nav className="snip-nav" aria-label="Main navigation">
          <p className="snip-nav-label">WORKSPACE</p>
          {navItems.slice(0, 2).map((item) => <NavItem key={item.label} {...item} active={page === item.label} onClick={() => setPage(item.label)} />)}
          <p className="snip-nav-label snip-nav-label-spaced">MANAGE</p>
          {navItems.slice(2).map((item) => <NavItem key={item.label} {...item} active={page === item.label} onClick={() => setPage(item.label)} />)}
        </nav>
        <div className="snip-sidebar-bottom">
          <div className="snip-help-card"><div className="snip-help-icon">?</div><div><strong>Need a hand?</strong><span>Visit our help center</span></div><Icon name="arrow" size={15} /></div>
          <button className="snip-profile" type="button" onClick={signOut} disabled={signingOut}>
            <span className="snip-avatar">{initials(user.name || user.email)}</span>
            <span className="snip-profile-info"><strong>{user.name || user.email.split("@")[0]}</strong><span>{user.email}</span></span>
            <Icon name="logout" size={17} />
          </button>
        </div>
      </aside>

      <main className="snip-main">
        <header className="snip-topbar">
          <div className="snip-breadcrumb"><span>Workspace</span><Icon name="chevron" size={14} /><strong>{titleMap[page]}</strong></div>
          <div className="snip-topbar-right"><span className="snip-role-pill">{role}</span><button className="snip-avatar snip-top-avatar" type="button" aria-label="Sign out" onClick={signOut}>{initials(user.name || user.email)}</button></div>
        </header>

        <div className="snip-content">
          {error && <Alert type="error" className="snip-inline-alert">{error}</Alert>}
          {notice && <div className="snip-toast" role="status">{notice}</div>}
          {page === "Overview" && <Overview
            workspace={activeWorkspace}
            links={activeLinks}
            totalClicks={totalClicks}
            user={user}
            role={role}
            canCreateLinks={canCreateLinks}
            onCreate={() => { setError(""); setModal({ type: "link" }); }}
            onViewLinks={() => setPage("Links")}
            onOpen={setModal}
            chartBars={chartBars}
          />}
          {page === "Links" && <LinksPage
            workspace={activeWorkspace}
            links={visibleLinks}
            query={query}
            setQuery={setQuery}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            canCreateLinks={canCreateLinks}
            canManageWorkspaces={canManageWorkspaces}
            canExportLinks={canExportLinks}
            onCreate={() => { setError(""); setModal({ type: "link" }); }}
            onOpen={setModal}
            onExport={exportCsv}
          />}
          {page === "Workspaces" && <WorkspacesPage
            workspaces={workspaces}
            links={data.links}
            selectedId={activeWorkspace.id}
            canManage={canManageWorkspaces}
            onSelect={(id) => { updateData((current) => ({ ...current, selectedWorkspace: id })); setPage("Overview"); }}
            onCreate={() => setModal({ type: "workspace" })}
          />}
          {page === "Shared with me" && <SharedPage links={visibleLinks} shares={data.shares} onOpen={setModal} />}
          {page === "Trash" && <TrashPage links={workspaceLinks.filter((link) => link.status === "trash" && (role !== "member" || link.createdBy === user.email))} onRestore={(id) => updateLink(id, { status: "active", deletedAt: undefined })} onDelete={(id) => updateData((current) => ({ ...current, links: current.links.filter((link) => link.id !== id) }))} />}
          {page === "People" && <PeoplePage
            people={data.people}
            invites={data.invites}
            currentEmail={user.email}
            onInvite={() => { setError(""); setModal({ type: "invite" }); }}
            onRevoke={(id) => updateData((current) => ({ ...current, invites: current.invites.filter((invite) => invite.id !== id) }))}
            onResend={(invite) => showMessage(`A resend request for ${invite.email} is ready for backend integration.`)}
            onResetPassword={(person) => showMessage(`A password reset request for ${person.email} is ready for backend integration.`)}
            onToggleActive={(id) => updateData((current) => ({ ...current, people: current.people.map((person) => person.id === id ? { ...person, disabled: !person.disabled } : person) }))}
            onRoleChange={(id, nextRole) => updateData((current) => ({ ...current, people: current.people.map((person) => person.id === id ? { ...person, role: nextRole } : person) }))}
          />}
          {page === "Settings" && <SettingsPage user={user} role={role} workspace={activeWorkspace} />}
        </div>
      </main>

      {modal && <Modal onClose={() => { setModal(null); setError(""); }}>
        {(modal.type === "link" || modal.type === "edit-link") && <LinkForm link={modal.link} workspaces={workspaces} selectedWorkspace={activeWorkspace.id} error={error} onSubmit={createLink} onCancel={() => { setModal(null); setError(""); }} />}
        {modal.type === "workspace" && <WorkspaceForm onSubmit={createWorkspace} onCancel={() => setModal(null)} />}
        {modal.type === "invite" && <InviteForm error={error} onSubmit={createInvite} onCancel={() => { setModal(null); setError(""); }} />}
        {modal.type === "link-detail" && <LinkDetail
          link={modal.link}
          canEdit={isAdmin || role === "coordinator" || modal.link.createdBy === user.email}
          onClose={() => setModal(null)}
          onCopy={() => copyText(shortUrl(modal.link.code))}
          onQr={() => openQr(modal.link)}
          onShare={() => { setError(""); setModal({ type: "share", link: modal.link }); }}
          onEdit={() => { setError(""); setModal({ type: "edit-link", link: modal.link }); }}
          onTrash={() => updateLink(modal.link.id, { status: "trash", deletedAt: new Date().toISOString().slice(0, 10) })}
          onPreview={() => window.open(`/preview/${encodeURIComponent(modal.link.code)}`, "_blank", "noopener,noreferrer")}
        />}
        {modal.type === "share" && <ShareForm link={modal.link} people={data.people} error={error} onSubmit={createShare} onCancel={() => { setModal(null); setError(""); }} />}
      </Modal>}
      {qr && <Modal onClose={() => setQr(null)} size="small">
        <div className="snip-modal-head"><div><p className="snip-eyebrow">QR CODE</p><h2>{qr.link.title}</h2></div><button className="snip-icon-button" onClick={() => setQr(null)} aria-label="Close"><Icon name="close" /></button></div>
        {qr.error ? <Alert type="error">{qr.error}</Alert> : qr.png ? <div className="snip-qr-wrap"><img src={qr.png} alt={`QR code for ${shortUrl(qr.link.code)}`} /><p>Scans open your short link, not the destination URL.</p></div> : <div className="snip-qr-loading"><span className="snip-spinner" /> Generating QR code…</div>}
        <div className="snip-modal-actions"><a className="snip-button snip-button-secondary" href={qr.png || undefined} download={`${qr.link.code}-qr.png`}><Icon name="download" size={16} /> PNG</a><a className="snip-button snip-button-secondary" href={qr.svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr.svg)}` : undefined} download={`${qr.link.code}-qr.svg`}><Icon name="download" size={16} /> SVG</a></div>
      </Modal>}
    </div>
  );
}

function NavItem({ label, icon, active, onClick, count }) {
  return <button type="button" className={`snip-nav-item${active ? " active" : ""}`} onClick={onClick}><Icon name={icon} /><span>{label}</span>{count > 0 && <span className="snip-nav-count">{count}</span>}</button>;
}

function PageHeading({ eyebrow, title, description, actions }) {
  return <div className="snip-page-heading"><div>{eyebrow && <p className="snip-eyebrow">{eyebrow}</p>}<h1>{title}</h1>{description && <p className="snip-page-description">{description}</p>}</div>{actions && <div className="snip-heading-actions">{actions}</div>}</div>;
}

function Overview({ workspace, links, totalClicks, user, role, canCreateLinks, onCreate, onViewLinks, onOpen, chartBars }) {
  const topLinks = [...links].sort((a, b) => b.clicks - a.clicks).slice(0, 4);
  return <>
    <PageHeading eyebrow={`GOOD MORNING, ${(user.name || "THERE").split(" ")[0].toUpperCase()}`} title={`Welcome to ${workspace.name}`} description="Here's what's happening with your links today." actions={canCreateLinks && <button className="snip-button snip-button-primary" onClick={onCreate}><Icon name="plus" size={17} /> Create a link</button>} />
    <div className="snip-stat-grid">
      <StatCard label="Total clicks" value={formatNumber(totalClicks)} change="+12.8%" icon="chart" tone="blue" />
      <StatCard label="Active links" value={formatNumber(links.length)} change="In this workspace" icon="link" tone="violet" />
      <StatCard label="Average CTR" value="8.24%" change="+2.4% this week" icon="arrow" tone="green" />
      <StatCard label="Your role" value={roleLabel(role)} change="Workspace access" icon="users" tone="amber" />
    </div>
    <div className="snip-overview-grid">
      <section className="snip-panel snip-chart-panel">
        <div className="snip-section-heading"><div><h2>Click activity</h2><p>Engagement over the last 30 days</p></div><select aria-label="Chart range" defaultValue="30"><option value="30">Last 30 days</option><option value="7">Last 7 days</option></select></div>
        <div className="snip-chart"><div className="snip-chart-y"><span>1k</span><span>750</span><span>500</span><span>250</span><span>0</span></div><div className="snip-chart-bars">{chartBars.map((height, index) => <span key={index} style={{ height: `${height}%` }} className={index > 19 ? "soft" : ""} />)}</div></div>
        <div className="snip-chart-x"><span>Feb 12</span><span>Feb 20</span><span>Mar 1</span><span>Mar 10</span><span>Today</span></div>
      </section>
      <section className="snip-panel snip-quick-panel">
        <div className="snip-section-heading"><div><h2>Quick actions</h2><p>Get things done faster</p></div></div>
        {canCreateLinks && <button className="snip-quick-action" onClick={onCreate}><span className="snip-action-icon purple"><Icon name="plus" /></span><span><strong>Create a new link</strong><small>Shorten and share a URL</small></span><Icon name="chevron" size={16} /></button>}
        {(role === "admin" || role === "coordinator") && <button className="snip-quick-action" onClick={() => onOpen({ type: "workspace" })}><span className="snip-action-icon blue"><Icon name="box" /></span><span><strong>Create a workspace</strong><small>Organize your team's links</small></span><Icon name="chevron" size={16} /></button>}
        <button className="snip-quick-action" onClick={onViewLinks}><span className="snip-action-icon green"><Icon name="chart" /></span><span><strong>View link analytics</strong><small>Explore clicks and engagement</small></span><Icon name="chevron" size={16} /></button>
      </section>
    </div>
    <section className="snip-panel snip-recent-panel">
      <div className="snip-section-heading"><div><h2>Top performing links</h2><p>Your most popular links this month</p></div><button className="snip-text-button" onClick={onViewLinks}>View all links <Icon name="arrow" size={15} /></button></div>
      <LinkTable links={topLinks} compact onOpen={(link) => onOpen({ type: "link-detail", link })} />
    </section>
  </>;
}

function StatCard({ label, value, change, icon, tone }) {
  return <div className="snip-stat-card"><div className={`snip-stat-icon ${tone}`}><Icon name={icon} size={19} /></div><p>{label}</p><strong>{value}</strong><span>{change}</span></div>;
}

function LinksPage({ workspace, links, query, setQuery, statusFilter, setStatusFilter, canCreateLinks, canManageWorkspaces, canExportLinks, onCreate, onOpen, onExport }) {
  return <>
    <PageHeading title="Links" description={`Manage and track the links in ${workspace.name}.`} actions={<>{canExportLinks && <button className="snip-button snip-button-secondary" onClick={onExport}><Icon name="download" size={16} /> Export CSV</button>}{canCreateLinks && <button className="snip-button snip-button-primary" onClick={onCreate}><Icon name="plus" size={17} /> Create a link</button>}</>} />
    <section className="snip-panel snip-links-panel">
      <div className="snip-toolbar"><label className="snip-search"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search links..." /></label><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter links"><option value="all">All links</option><option value="active">Active</option></select><span className="snip-result-count">{links.length} links</span></div>
      {links.length ? <LinkTable links={links} onOpen={(link) => onOpen({ type: "link-detail", link })} /> : <EmptyState title="No links found" description={query ? "Try another search term." : "Create your first short link to get started."} />}
    </section>
  </>;
}

function LinkTable({ links, onOpen, compact = false }) {
  return <div className={`snip-table-wrap${compact ? " compact" : ""}`}><table className="snip-table"><thead><tr><th>LINK</th><th>SHORT URL</th><th>CLICKS</th><th>CREATED</th><th /></tr></thead><tbody>{links.map((link) => <tr key={link.id} onClick={() => onOpen(link)} tabIndex={0} onKeyDown={(event) => event.key === "Enter" && onOpen(link)}><td><div className="snip-link-title"><span className="snip-favicon">{link.destination.replace(/^https?:\/\//, "")[0].toUpperCase()}</span><span><strong>{link.title}</strong><small>{truncate(link.destination, 48)}</small></span></div></td><td><span className="snip-short-url">{shortUrl(link.code)}</span></td><td><strong className="snip-click-count">{formatNumber(link.clicks)}</strong></td><td>{formatDate(link.createdAt)}</td><td><button className="snip-icon-button" aria-label={`Open ${link.title}`} onClick={(event) => { event.stopPropagation(); onOpen(link); }}><Icon name="more" /></button></td></tr>)}</tbody></table></div>;
}

function WorkspacesPage({ workspaces, links, selectedId, canManage, onSelect, onCreate }) {
  return <>
    <PageHeading title="Workspaces" description="Keep projects and teams organized in one place." actions={canManage && <button className="snip-button snip-button-primary" onClick={onCreate}><Icon name="plus" size={17} /> New workspace</button>} />
    {!canManage && <div className="snip-info-banner">You have read access to these workspaces. Ask an Admin or Coordinator to create a new workspace.</div>}
    <div className="snip-workspace-grid">{workspaces.map((workspace, index) => {
      const count = links.filter((link) => link.workspaceId === workspace.id && link.status === "active").length;
      return <button className={`snip-workspace-card${workspace.id === selectedId ? " selected" : ""}`} key={workspace.id} onClick={() => onSelect(workspace.id)}><div className={`snip-workspace-card-icon palette-${index % 4}`}>{initials(workspace.name).slice(0, 1)}</div><div className="snip-workspace-card-more"><Icon name="more" /></div><h2>{workspace.name}</h2><p>Workspace</p><div className="snip-workspace-card-meta"><span><Icon name="link" size={15} />{count} links</span><span><Icon name="users" size={15} />Team workspace</span></div><div className="snip-workspace-card-footer"><span>Created {formatDate(workspace.createdAt)}</span><span>Open workspace <Icon name="arrow" size={14} /></span></div></button>;
    })}</div>
  </>;
}

function SharedPage({ links, shares, onOpen }) {
  return <>
    <PageHeading title="Shared with me" description="Links that teammates have shared directly with you." />
    <section className="snip-panel snip-links-panel"><div className="snip-shared-intro"><span className="snip-action-icon blue"><Icon name="share" /></span><div><strong>Directly shared links</strong><p>Access is temporary and may expire on the date shown.</p></div></div>
      {links.length ? <div className="snip-shared-list">{links.map((link) => { const share = shares.find((item) => item.linkId === link.id); return <button className="snip-shared-row" key={link.id} onClick={() => onOpen({ type: "link-detail", link })}><span className="snip-favicon">{link.title[0]}</span><span className="snip-shared-title"><strong>{link.title}</strong><small>{shortUrl(link.code)}</small></span><span className="snip-share-expiry">Expires {formatDate(share?.expiresAt)}</span><Icon name="chevron" size={16} /></button>; })}</div> : <EmptyState title="Nothing shared yet" description="When a teammate shares a link with you, it will appear here." />}
    </section>
  </>;
}

function TrashPage({ links, onRestore, onDelete }) {
  return <>
    <PageHeading title="Trash" description="Deleted links are kept for 30 days before they’re permanently removed." />
    <div className="snip-info-banner"><Icon name="trash" size={17} /> Links in trash will be permanently deleted 30 days after they were removed.</div>
    <section className="snip-panel snip-links-panel">{links.length ?     <div className="snip-trash-list">{links.map((link) => <div className="snip-trash-row" key={link.id}><div className="snip-link-title"><span className="snip-favicon muted">{link.title[0]}</span><span><strong>{link.title}</strong><small>{shortUrl(link.code)} · Deleted {formatDate(link.deletedAt)}</small></span></div><div className="snip-trash-actions"><button className="snip-text-button" onClick={() => onRestore(link.id)}>Restore</button><button className="snip-danger-button" onClick={() => window.confirm(`Permanently delete "${link.title}"? This cannot be undone.`) && onDelete(link.id)}>Delete permanently</button></div></div>)}</div> : <EmptyState title="Trash is empty" description="Links you delete will appear here for 30 days." />}</section>
  </>;
}

function PeoplePage({ people, invites, currentEmail, onInvite, onRevoke, onResend, onResetPassword, onToggleActive, onRoleChange }) {
  return <>
    <PageHeading title="People" description="Manage your team and their workspace roles." actions={<button className="snip-button snip-button-primary" onClick={onInvite}><Icon name="plus" size={17} /> Invite people</button>} />
    <section className="snip-panel snip-links-panel"><div className="snip-panel-title"><div><h2>Team members</h2><p>{people.length} people have access to Snip</p></div></div><div className="snip-people-list">{people.map((person) => <div className={`snip-person-row${person.disabled ? " is-disabled" : ""}`} key={person.id}><span className="snip-avatar">{initials(person.name)}</span><span className="snip-person-info"><strong>{person.name}{person.email === currentEmail ? " (you)" : ""}</strong><small>{person.email}</small></span>{person.email === currentEmail ? <span className={`snip-role-badge role-${person.role}`}>{roleLabel(person.role)}</span> : <select className="snip-role-select" aria-label={`Role for ${person.name}`} value={person.role} onChange={(event) => onRoleChange(person.id, event.target.value)}><option value="coordinator">Coordinator</option><option value="member">Member</option><option value="viewer">Viewer</option></select>}<span className={person.disabled ? "snip-pending" : "snip-member-status"}>{person.disabled ? "Disabled" : "Active"}</span>{person.email !== currentEmail && <div className="snip-person-actions"><button className="snip-text-button" onClick={() => onResetPassword(person)}>Reset password</button><button className={person.disabled ? "snip-text-button" : "snip-danger-button"} onClick={() => onToggleActive(person.id)}>{person.disabled ? "Enable" : "Disable"}</button></div>}</div>)}</div></section>
    <section className="snip-panel snip-invites-panel"><div className="snip-panel-title"><div><h2>Pending invites</h2><p>Invitations waiting to be accepted</p></div></div>{invites.length ? invites.map((invite) => <div className="snip-person-row" key={invite.id}><span className="snip-avatar invite-avatar">{initials(invite.email)}</span><span className="snip-person-info"><strong>{invite.email}</strong><small>Invited {formatDate(invite.sentAt)}</small></span><span className={`snip-role-badge role-${invite.role}`}>{roleLabel(invite.role)}</span><span className="snip-pending">Pending</span><button className="snip-text-button" onClick={() => onResend(invite)}>Resend</button><button className="snip-danger-button" onClick={() => onRevoke(invite.id)}>Revoke</button></div>) : <div className="snip-empty-inline">No pending invitations.</div>}</section>
  </>;
}

function SettingsPage({ user, role, workspace }) {
  return <>
    <PageHeading title="Settings" description="Manage your Snip account and workspace preferences." />
    <div className="snip-settings-grid"><section className="snip-panel snip-settings-card"><div className="snip-panel-title"><div><h2>Workspace details</h2><p>Workspace information and access</p></div></div><dl className="snip-settings-list"><div><dt>Workspace name</dt><dd>{workspace.name}</dd></div><div><dt>Workspace role</dt><dd><span className={`snip-role-badge role-${role}`}>{roleLabel(role)}</span></dd></div><div><dt>Default link visibility</dt><dd>Workspace members</dd></div><div><dt>Data retention</dt><dd>Trash is retained for 30 days</dd></div></dl><div className="snip-settings-note">This frontend-only workspace data is saved in this browser. Backend files and APIs are unchanged.</div></section><section className="snip-panel snip-settings-card"><div className="snip-panel-title"><div><h2>Your profile</h2><p>Signed in account details</p></div></div><dl className="snip-settings-list"><div><dt>Name</dt><dd>{user.name || "—"}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Role</dt><dd>{roleLabel(role)}</dd></div></dl><div className="snip-settings-note">Profile and workspace settings will connect to your account API when the backend endpoints are ready.</div></section></div>
  </>;
}

function LinkDetail({ link, canEdit, onClose, onCopy, onQr, onShare, onEdit, onTrash, onPreview }) {
  return <><div className="snip-modal-head"><div><p className="snip-eyebrow">LINK DETAILS</p><h2>{link.title}</h2></div><button className="snip-icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div><div className="snip-detail-url"><span className="snip-favicon">{link.title[0]}</span><div><strong>{shortUrl(link.code)}</strong><small>{truncate(link.destination, 64)}</small></div><button className="snip-icon-button" onClick={onCopy} aria-label="Copy short URL"><Icon name="copy" size={17} /></button></div><div className="snip-detail-stats"><div><span>Total clicks</span><strong>{formatNumber(link.clicks)}</strong></div><div><span>Created</span><strong>{formatDate(link.createdAt)}</strong></div><div><span>Status</span><strong className="snip-active-status">Active</strong></div></div><div className="snip-detail-chart"><div><strong>Click activity</strong><span>Last 7 days</span></div><div className="snip-mini-chart">{[30, 55, 40, 76, 52, 90, 66].map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}</div><div className="snip-mini-chart-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div><div className="snip-modal-actions snip-detail-actions"><button className="snip-button snip-button-secondary" onClick={onPreview}><Icon name="arrow" size={16} /> Test preview</button><button className="snip-button snip-button-secondary" onClick={onQr}><Icon name="qr" size={16} /> QR code</button>{canEdit && <><button className="snip-button snip-button-secondary" onClick={onEdit}>Edit link</button><button className="snip-button snip-button-secondary" onClick={onShare}><Icon name="share" size={16} /> Share</button><button className="snip-button snip-button-danger" onClick={onTrash}><Icon name="trash" size={16} /> Move to trash</button></>}</div></>;
}

function Modal({ children, onClose, size = "default" }) {
  return <div className="snip-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className={`snip-modal ${size === "small" ? "snip-modal-small" : ""}`} role="dialog" aria-modal="true">{children}</section></div>;
}

function LinkForm({ link, workspaces, selectedWorkspace, error, onSubmit, onCancel }) {
  const editing = Boolean(link);
  return <><div className="snip-modal-head"><div><p className="snip-eyebrow">{editing ? "EDIT LINK" : "NEW LINK"}</p><h2>{editing ? "Edit short link" : "Create a short link"}</h2><p>{editing ? "Update the destination, label, or workspace." : "Turn a long URL into a memorable, trackable link."}</p></div><button className="snip-icon-button" onClick={onCancel} aria-label="Close"><Icon name="close" /></button></div><form className="snip-form" onSubmit={onSubmit}><label>Destination URL<input name="destination" type="url" required placeholder="https://example.com/your-page" defaultValue={link?.destination || ""} autoFocus /></label><label>Link name <span className="snip-optional">Optional</span><input name="title" placeholder="e.g. Product launch" defaultValue={link?.title || ""} /></label><label>Custom alias <span className="snip-optional">Optional</span><div className="snip-alias-input"><span>{window.location.host}/</span><input name="alias" placeholder="your-alias" defaultValue={link?.code || ""} /></div><small>Use 3–30 letters, numbers, hyphens or underscores.</small></label><label>Workspace<select name="workspaceId" defaultValue={link?.workspaceId || selectedWorkspace}>{workspaces.map((workspace) => <option key={workspace.id} value={workspace.id}>{workspace.name}</option>)}</select></label>{error && <Alert type="error">{error}</Alert>}<div className="snip-modal-actions"><button type="button" className="snip-button snip-button-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="snip-button snip-button-primary">{editing ? "Save changes" : <><Icon name="plus" size={16} /> Create link</>}</button></div></form></>;
}

function WorkspaceForm({ onSubmit, onCancel }) {
  return <><div className="snip-modal-head"><div><p className="snip-eyebrow">NEW WORKSPACE</p><h2>Create a workspace</h2><p>Give your team a place to organize links by project.</p></div><button className="snip-icon-button" onClick={onCancel} aria-label="Close"><Icon name="close" /></button></div><form className="snip-form" onSubmit={onSubmit}><label>Workspace name<input name="name" required maxLength={60} placeholder="e.g. Customer success" autoFocus /></label><div className="snip-info-banner"><Icon name="users" size={17} /> You can invite teammates to this workspace after creating it.</div><div className="snip-modal-actions"><button type="button" className="snip-button snip-button-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="snip-button snip-button-primary">Create workspace</button></div></form></>;
}

function InviteForm({ error, onSubmit, onCancel }) {
  return <><div className="snip-modal-head"><div><p className="snip-eyebrow">TEAM ACCESS</p><h2>Invite people</h2><p>Invite a teammate and choose their workspace role.</p></div><button className="snip-icon-button" onClick={onCancel} aria-label="Close"><Icon name="close" /></button></div><form className="snip-form" onSubmit={onSubmit}><label>Email address<input name="email" type="email" required placeholder="teammate@company.com" autoFocus /></label><label>Role<select name="role" defaultValue="member"><option value="coordinator">Coordinator</option><option value="member">Member</option><option value="viewer">Viewer</option></select></label><div className="snip-role-descriptions"><p><strong>Coordinator</strong> — Manage workspaces and all links in them.</p><p><strong>Member</strong> — Create links and manage links they own.</p><p><strong>Viewer</strong> — View links and analytics, export CSV.</p></div>{error && <Alert type="error">{error}</Alert>}<div className="snip-modal-actions"><button type="button" className="snip-button snip-button-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="snip-button snip-button-primary">Send invite</button></div></form></>;
}

function ShareForm({ link, people, error, onSubmit, onCancel }) {
  const viewers = people.filter((person) => person.role === "viewer");
  return <><div className="snip-modal-head"><div><p className="snip-eyebrow">SHARE LINK</p><h2>Share with a Viewer</h2><p>Grant temporary access to this link and its stats.</p></div><button className="snip-icon-button" onClick={onCancel} aria-label="Close"><Icon name="close" /></button></div>{viewers.length ? <form className="snip-form" onSubmit={onSubmit}><input type="hidden" name="linkId" value={link.id} /><label>Link<input value={`${shortUrl(link.code)} · ${link.title}`} readOnly /></label><label>Viewer<select name="email" required defaultValue=""><option value="" disabled>Select a Viewer</option>{viewers.map((person) => <option key={person.id} value={person.email}>{person.name} ({person.email})</option>)}</select></label><label>Access expires<input name="expiresAt" type="date" min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} defaultValue={new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)} required /></label><div className="snip-info-banner">Access defaults to 30 days. The Viewer can read link details and stats but cannot edit the link.</div>{error && <Alert type="error">{error}</Alert>}<div className="snip-modal-actions"><button type="button" className="snip-button snip-button-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="snip-button snip-button-primary">Share link</button></div></form> : <><div className="snip-info-banner">Add a team member with the Viewer role before sharing this link.</div><div className="snip-modal-actions"><button className="snip-button snip-button-secondary" onClick={onCancel}>Close</button></div></>}</>;
}

function EmptyState({ title, description }) {
  return <div className="snip-empty-state"><span className="snip-empty-icon"><Icon name="link" size={23} /></span><h2>{title}</h2><p>{description}</p></div>;
}

function roleLabel(role) {
  return ({ admin: "Admin", coordinator: "Coordinator", member: "Member", viewer: "Viewer" })[role] || "Member";
}

function truncate(text, max) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default DashboardPage;
