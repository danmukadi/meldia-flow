'use client'

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useBoard } from '@/hooks/useBoard';
import { useBoardStorage } from '@/hooks/useBoardStorage';
import { useViewport } from '@/hooks/useViewport';
import { useSelection } from '@/hooks/useSelection';
import { useDraggablePanel } from '@/hooks/useDraggablePanel';
import { useCutMode } from '@/hooks/useCutMode';
import { useCardEditor } from '@/hooks/useCardEditor';
import JumpstartKey from '@/components/app/JumpstartKey';
import LeftSidebar, { SIDEBAR_TABS } from '@/components/app/sidebar/LeftSidebar';
import CenterMarker from '@/components/app/board/CenterMarker';
import ConnectionLines from '@/components/app/board/ConnectionLines';
import CutOverlay from '@/components/app/board/CutOverlay';
import Minimap from '@/components/app/board/Minimap';
import ButtonColumn from '@/components/app/command-center/ButtonColumn';
import SignUpPrompt, { type SignUpReason } from '@/components/app/auth/SignUpPrompt';
import LogOutConfirm from '@/components/app/auth/LogOutConfirm';
import { countRun } from '@/hooks/feedbackStore';
import { countGuestRun, guestHasRunsLeft } from '@/hooks/guestRuns';
import { consumeRun } from '@/server/runs';
import PlanWall from '@/components/app/auth/PlanWall';
import { goToCheckout } from '@/lib/checkout';
import { isSubscribed } from '@/lib/flow/plan';
import type { BillingPlan } from '@/lib/pricing';
import { sendPrompt } from '@/components/app/feedback/sendFeedback';
import SystemDialog, { type SystemDialogState } from '@/components/app/auth/SystemDialog';
import type { SavedSystem } from '@/components/app/sidebar/SavedSystems';
import { systemLimitFor } from '@/lib/flow/plan';
import SystemConflict from '@/components/app/auth/SystemConflict';
import { getBrowserSupabase } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import StatusStrip from '@/components/app/command-center/StatusStrip';
import AddList, { ADD_OPTIONS, type AddOptionId } from '@/components/app/command-center/AddList';
import ExpenseKindPicker from '@/components/app/command-center/ExpenseKindPicker';
import { useAppTheme } from '@/components/app/appTheme';
import CommandCenterIdle from '@/components/app/command-center/CommandCenterIdle';
import IncomeForm from '@/components/app/command-center/forms/IncomeForm';
import ExpenseForm from '@/components/app/command-center/forms/ExpenseForm';
import ExpenseGroupForm from '@/components/app/command-center/forms/ExpenseGroupForm';
import SavingsForm from '@/components/app/command-center/forms/SavingsForm';
import SystemNamingForm from '@/components/app/command-center/forms/SystemNamingForm';
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard';
import ExpenseCard from '@/components/app/expense-card/ExpenseCard';
import ExpenseGroupCard from '@/components/app/expense-card/ExpenseGroupCard';
import SavingsFlowCard from '@/components/app/savings-card/SavingsCard';
import SuggestedEdit, { suggestionTarget } from '@/components/app/board/SuggestedEdit';
import { analyze } from '@/lib/flow/results';
// Board data, money math and rules live in src/lib/flow (shared with the server later)
import type { ExpenseGroupItem } from '@/lib/flow/types';
import {
  JUMPSTART_KEY_ID, JUMPSTART_KEY_SIZE, INCOME_FLOW_SIZE, EXPENSE_SIZE, EXPENSE_GROUP_SIZE, SAVING_SIZE, PLACEMENT_GAP,
  SYSTEM_FOCUS_ZOOM, INCOME_FOCUS_ZOOM, EXPENSE_FOCUS_ZOOM, SAVING_FOCUS_ZOOM,
  SYSTEM_LINK_COLOR, GUEST_LIMITS, RELAXED_RUN_LIMITS,
} from '@/lib/flow/constants';
import { findFreeSpot as findFreeSpotAmong } from '@/lib/flow/placement';
import { boardHasContent, systemComponentIds as reachableFromSystem } from '@/lib/flow/graph';
import { boardCards as cardsOn, connectionPath as pathBetween, positionOf as positionOn } from '@/lib/flow/geometry';
import { cutConnection as cutLink, linkComponents, linkIncomeToSystem, moveComponents, removeComponents, removeSystem, setPayerLink } from '@/lib/flow/actions';
import {
  canRunSystem as canRun, monthlyIncomeTotal as totalMonthlyIncome,
  nextStepMessage as nextStepFor, systemHealth, systemStats, incomeShares,
} from '@/lib/flow/stats';

// Grid configuration
const SPACING = 18;
const COLS = 707;
const ROWS = 707;
const GRID_WIDTH = COLS * SPACING;
const GRID_HEIGHT = ROWS * SPACING;
const DOT_SPACING = 26; // distance between background dots

// How long the green "System created" reward shows before naming closes.
const NAMING_SUCCESS_MS = 1600;

// Run system: how long "Analyzing..." shows, then how long the green success shows.
const RUN_ANALYZE_MS = 2400;
const RUN_SUCCESS_MS = 1400;
export default function Test2Page() {
  // Pan / zoom / fly-to / panning controls: see src/hooks/useViewport.ts
  const { panOffset, setPanOffset, zoom, isPanning, isSpaceHeld, clamp, toGridPoint, flyTo, handleWheel, startPan } =
    useViewport({ gridWidth: GRID_WIDTH, gridHeight: GRID_HEIGHT });
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false); // slides open on load (see effect below)
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<string>(SIDEBAR_TABS[0].id);
  // The solution open on the Results tab: the grid shows its suggested edit.
  const [openSolutionId, setOpenSolutionId] = useState<string | null>(null);
  // Every run bumps `runCount` (which remounts the Results panel) and sets
  // `introPending`; the panel clears it when it plays the intro, so the intro
  // plays once per run and never when returning to the tab or from a solution.
  const [runCount, setRunCount] = useState(0);
  const [introPending, setIntroPending] = useState(false);

  // Command Center "add" mode: the + button swaps the panel for a search
  // list of things to add. V1 rule: until a system exists, System is the
  // only choice; after that the others (Income, Expense, Saving) show.
  const [isAddMode, setIsAddMode] = useState(false);
  // All board data (components, links, the system), undo and saving: see src/hooks/useBoard.ts
  const {
    board, isLoaded: isDataLoaded, loadBoard, updateBoard,
    setConnections, setIncomeFlows, setExpenseFlows, setSavingFlows, setExpenseGroups,
    setJumpstartPos, setSystemName, setSystemCreatedAt,
    hasHistory, takeSnapshot, pushHistory, setPendingSnapshot, commitPending, undo,
  } = useBoard();
  const { connections, incomeFlows, expenseFlows, savingFlows, expenseGroups, jumpstartPos, systemName, systemCreatedAt } = board;

  // --- Accounts and where the board lives (src/hooks/useBoardStorage.ts, docs/funnel.md) ---
  // A guest's board lives in this tab only, with a limit on each kind of card. Signing
  // up moves it into their account, which is then where it lives. Without Supabase
  // set up there are no accounts, so no limits.
  const { user, isReady: authReady, isConfigured: hasAccounts } = useAuth();
  const storage = useBoardStorage({ userId: user?.id ?? null, authReady, board, isLoaded: isDataLoaded, loadBoard });
  const [signUpReason, setSignUpReason] = useState<SignUpReason | null>(null);
  const router = useRouter();
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const isGuest = hasAccounts && authReady && !user;
  const cardCount = { income: incomeFlows.length, expense: expenseFlows.length + expenseGroups.length, saving: savingFlows.length };
  // the kinds a guest has used up: they get a lock in the add list
  const lockedIds: AddOptionId[] = isGuest ? (['income', 'expense', 'saving'] as const).filter(kind => cardCount[kind] >= GUEST_LIMITS[kind]) : [];
  const [addQuery, setAddQuery] = useState('');
  // The Jumpstart Key (system creation card) on the grid. null = no system yet.
  const hasSystem = jumpstartPos !== null;

  // Naming mode: right after a system is created, the Command Center becomes a
  // name input and every keystroke is mirrored live on the Jumpstart Key.
  const [isNamingSystem, setIsNamingSystem] = useState(false);
  const finishNaming = () => {
    commitPending(); // creating the system can now be undone
    const name = systemName.trim() || 'Untitled System';
    setSystemName(name);
    setIsNamingSystem(false);
  };
  // Reward moment: Done turns green with a check for a beat, then naming
  // closes. With a system in place, the Command Center's default view is the
  // add list, so Income, Expense and Saving show right away.
  const [namingSuccess, setNamingSuccess] = useState(false);
  const confirmNaming = () => {
    if (namingSuccess) return;
    setNamingSuccess(true);
    setTimeout(() => {
      finishNaming();
      setNamingSuccess(false);
    }, NAMING_SUCCESS_MS);
  };
  // Deleting a system is a big deal: the sidebar's x button opens an
  // "are you sure?" step, and everything that would go with it glows on the grid.
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const cancelDelete = () => setIsConfirmingDelete(false);

  // Income questions: picking Income in the add list creates an income card and
  // the Command Center asks about it; answers are mirrored on the card live.
  // The create / edit flow for each kind of card (see src/hooks/useCardEditor.ts),
  // tied into undo: the "before" snapshot becomes an undo step only on Done.
  const editorUndo = {
    begin: () => setPendingSnapshot(takeSnapshot()),
    commit: commitPending,
    discard: () => setPendingSnapshot(null),
  };
  const removeCards = (...ids: string[]) => updateBoard(b => removeComponents(b, new Set(ids)));
  const incomeEditor = useCardEditor({ items: incomeFlows, setItems: setIncomeFlows, remove: removeCards, undo: editorUndo });
  const expenseEditor = useCardEditor({ items: expenseFlows, setItems: setExpenseFlows, remove: removeCards, undo: editorUndo });
  const savingEditor = useCardEditor({ items: savingFlows, setItems: setSavingFlows, remove: removeCards, undo: editorUndo });
  const groupEditor = useCardEditor({ items: expenseGroups, setItems: setExpenseGroups, remove: removeCards, undo: editorUndo });
  // Typed text in the number fields (kept as text so "12." can be typed).
  const [incomeAmountText, setIncomeAmountText] = useState('');
  const [expenseAmountText, setExpenseAmountText] = useState('');
  const [savingAmountText, setSavingAmountText] = useState('');
  const [savingGoalText, setSavingGoalText] = useState('');
  const [groupAmountTexts, setGroupAmountTexts] = useState<string[]>([]);
  // Something is being filled in: only one thing at a time.
  const isBusyEditing = !!(incomeEditor.editingId || expenseEditor.editingId || savingEditor.editingId || groupEditor.editingId || isNamingSystem);
  // Picking Expense first asks: one expense, or a group of them?
  const [isPickingExpenseKind, setIsPickingExpenseKind] = useState(false);

  // Once a system exists, the add list IS the Command Center's default view
  // (the "Creation" tab). Before that, it only shows after pressing +.
  const showAddList = !isBusyEditing && (isAddMode || hasSystem);
  const addInputRef = useRef<HTMLInputElement>(null);
  // The status strip shows "Thinking... / Creation" for the whole flow.
  const isCreating = showAddList || isPickingExpenseKind || isBusyEditing;

  const openAddMode = () => {
    if (isNamingSystem) finishNaming();
    setAddQuery('');
    setIsAddMode(true);
  };
  const closeAddMode = () => { setIsAddMode(false); setAddQuery(''); setIsPickingExpenseKind(false); };

  // The + button: opens the add list (or focuses its search when it's already
  // showing); does nothing while questions are open.
  const onAdd = () => {
    if (isBusyEditing && !isNamingSystem) return; // finish the open questions first
    setIsPickingExpenseKind(false);
    if (hasSystem && !isNamingSystem) addInputRef.current?.focus(); // list is already showing
    else if (isAddMode) closeAddMode();
    else openAddMode();
  };

  const addResults = ADD_OPTIONS
    .filter(option => (hasSystem ? option.id !== 'system' : option.id === 'system'))
    .filter(option => option.label.toLowerCase().includes(addQuery.trim().toLowerCase()));


  // The Command Center (buttons + panels) can be dragged around the screen.
  const commandCenter = useDraggablePanel();

  // On load, slide the sidebar out to the Home tab. The short delay lets the
  // closed position paint first so the slide transition actually plays.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSidebarTab('home');
      setIsSidebarExpanded(true);
    }, 300);
    return () => clearTimeout(timer);
  }, []);


  const centerX = GRID_WIDTH / 2;
  const centerY = GRID_HEIGHT / 2;

  // Every card on the board (grid coordinates); all of them can be selected and dragged.
  const boardCards = cardsOn(board);
  const selectableCards = boardCards;
  // Selecting and dragging components: see src/hooks/useSelection.ts
  const { selectedIds, marquee, handleComponentMouseDown, handleGridMouseDown } = useSelection({
    toGridPoint,
    selectableCards,
    positionOf: id => positionOn(board, id),
    onDragStart: pushHistory, // one undo step per drag
    onDrag: (starts, dx, dy) => updateBoard(b => moveComponents(b, starts, dx, dy)),
  });


  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [theme] = useAppTheme(); // the dots are drawn in a colour that shows on the page

  // Draw main canvas dots
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Save context
    ctx.save();

    // Apply transformations
    ctx.translate(panOffset.x, panOffset.y);
    ctx.scale(zoom, zoom);

    // Draw dots. DOT_SPACING only controls how far apart the dots are drawn;
    // the workspace size still comes from SPACING, so cards don't move.
    ctx.fillStyle = theme === 'dark' ? '#d1d5db' : '#1f2937'; // light mode: a step darker than the original #374151
    for (let y = 0; y < GRID_HEIGHT; y += DOT_SPACING) {
      for (let x = 0; x < GRID_WIDTH; x += DOT_SPACING) {
        ctx.fillRect(x, y, 0.5, .5);
      }
    }

    // Restore context
    ctx.restore();
  }, [panOffset, zoom, theme]);

  const findFreeSpot = (w: number, h: number, anchor: { x: number; y: number }) => findFreeSpotAmong(boardCards, w, h, anchor);

  // Components connected to the system: everything reachable from the
  // Jumpstart Key through connections (links in either direction count).
  // Deleting the system deletes all of these too.
  const systemComponentIds = reachableFromSystem(connections, hasSystem);

  const deleteSystem = () => {
    const gone = new Set([...systemComponentIds, JUMPSTART_KEY_ID]);
    updateBoard(b => removeSystem(b, systemComponentIds));
    for (const editor of [incomeEditor, expenseEditor, savingEditor, groupEditor]) {
      if (editor.editingId && gone.has(editor.editingId)) editor.clear();
    }
    setIsNamingSystem(false);
    setIsConfirmingDelete(false);
  };

  // Cancel while naming: undo the creation entirely (same cleanup as delete).
  const cancelNaming = () => {
    deleteSystem();
    setPendingSnapshot(null);
  };

  // --- Income components ---
  const editingIncome = incomeEditor.editing;
  const editingIncomeId = incomeEditor.editingId;
  const incomeSuccess = incomeEditor.success;
  const incomeBeforeEdit = incomeEditor.before;
  const updateEditingIncome = incomeEditor.update;

  // Where a new card goes: beside the first income, else the system key, else
  // the center marker (see findFreeSpot).
  const centerOf = (p: { x: number; y: number }, size: { width: number; height: number }) => ({ x: p.x + size.width / 2, y: p.y + size.height / 2 });
  const gridCenter = { x: GRID_WIDTH / 2, y: GRID_HEIGHT / 2 }; // the center marker
  const keyAnchor = () => (jumpstartPos ? centerOf(jumpstartPos, JUMPSTART_KEY_SIZE) : gridCenter);
  const incomeAnchor = () => (incomeFlows[0] ? centerOf(incomeFlows[0].position, INCOME_FLOW_SIZE) : keyAnchor());
  const focusOn = (p: { x: number; y: number }, size: { width: number; height: number }, zoomTo: number) => {
    const c = centerOf(p, size);
    flyTo(c.x, c.y, zoomTo);
  };

  // Open (or close, with null) a solution from the Results tab. Opening flies
  // to the card it would edit, framing it and its suggested copy in the part
  // of the screen the sidebar leaves free.
  // What a run finds, worked out from the board (the Results tab, its fixes and their previews).
  const analysis = analyze(board);
  const SIDEBAR_WIDTH = 352; // w-[22rem]
  const SUGGESTION_MAX_ZOOM = 0.7;
  const openSolution = (id: string | null) => {
    setOpenSolutionId(id);
    const solution = analysis.solutions.find(s => s.id === id);
    const target = solution && suggestionTarget(board, solution);
    if (!target) return;
    const { card, size } = target;
    // frame the card and its suggested copy, plus the income card when the
    // suggestion changes something else, so its improvement is in view too
    let left = card.position.x, top = card.position.y;
    let right = card.position.x + size.width * 2 + PLACEMENT_GAP, bottom = card.position.y + size.height;
    const income = solution.target !== 'income' ? incomeFlows[0] : undefined;
    if (income) {
      left = Math.min(left, income.position.x);
      top = Math.min(top, income.position.y);
      right = Math.max(right, income.position.x + INCOME_FLOW_SIZE.width);
      bottom = Math.max(bottom, income.position.y + INCOME_FLOW_SIZE.height);
    }
    // zoom out to take it all in, never in (at most SUGGESTION_MAX_ZOOM, and no closer than the view is now)
    const zoomTo = Math.min(zoom, SUGGESTION_MAX_ZOOM, (window.innerWidth - SIDEBAR_WIDTH - 160) / (right - left), (window.innerHeight - 160) / (bottom - top));
    flyTo((left + right) / 2 - SIDEBAR_WIDTH / 2 / zoomTo, (top + bottom) / 2, zoomTo);
  };
  const activeSolution = sidebarTab === 'results' && isSidebarExpanded ? analysis.solutions.find(s => s.id === openSolutionId) : undefined;
  // With a suggestion open, the income cards show what it would improve (the one
  // it edits is dimmed and shows it on its suggested copy instead).
  const projectedBoard = activeSolution && activeSolution.target !== 'income' ? activeSolution.apply(board) : null;

  // New income card beside the system key, zoomed in on, with the Command
  // Center switched to its questions.
  const startIncome = () => {
    const position = findFreeSpot(INCOME_FLOW_SIZE.width, INCOME_FLOW_SIZE.height, keyAnchor());
    incomeEditor.start({ id: `income-flow-${crypto.randomUUID()}`, source: '', payAmount: 0, frequency: 'bi-weekly', position });
    setIncomeAmountText('');
    focusOn(position, INCOME_FLOW_SIZE, INCOME_FOCUS_ZOOM);
  };
  const deleteIncomeFlow = (id: string) => {
    removeCards(id);
    if (editingIncomeId === id) incomeEditor.clear();
  };
  // Done: green "Income added" for a beat, then it joins the system (linked to the key).
  const confirmIncome = () =>
    incomeEditor.confirm(income => {
      if (!income.source.trim()) updateEditingIncome({ source: 'Income' });
      if (hasSystem) updateBoard(b => linkIncomeToSystem(b, income.id));
    });
  // Cancel: a new income is removed; an edited one goes back to how it was.
  const cancelIncome = incomeEditor.cancel;
  // Edit button: reopen its questions with the saved answers filled in.
  const editIncome = (id: string) => {
    if (isBusyEditing) return; // one thing at a time
    closeAddMode();
    const income = incomeEditor.edit(id);
    if (!income) return;
    setIncomeAmountText(income.payAmount ? String(income.payAmount) : '');
    focusOn(income.position, INCOME_FLOW_SIZE, INCOME_FOCUS_ZOOM);
  };

  // --- Expense components ---
  const editingExpense = expenseEditor.editing;
  const editingExpenseId = expenseEditor.editingId;
  const expenseSuccess = expenseEditor.success;
  const expenseBeforeEdit = expenseEditor.before;
  const updateEditingExpense = expenseEditor.update;
  // Total monthly income, for each card's "% of income".
  const monthlyIncomeTotal = totalMonthlyIncome(board);
  const incomeName = (id: string | null) => incomeFlows.find(c => c.id === id)?.source || null;

  // New expense card beside the first income (or the system key). "Paid by"
  // starts on General income: no links are made for the user.
  const startExpense = () => {
    const position = findFreeSpot(EXPENSE_SIZE.width, EXPENSE_SIZE.height, incomeAnchor());
    expenseEditor.start({
      id: `expense-flow-${crypto.randomUUID()}`, name: '', amount: 0, frequency: 'monthly', category: 'Other', paidBy: null, position,
    });
    setExpenseAmountText('');
    focusOn(position, EXPENSE_SIZE, EXPENSE_FOCUS_ZOOM);
  };
  // The Compact / Expand button of an expense, a group or a saving. Its size is saved with the board.
  const setCompact = (id: string, compact: boolean) =>
    updateBoard(b => ({
      ...b,
      expenseFlows: b.expenseFlows.map(c => (c.id === id ? { ...c, compact } : c)),
      expenseGroups: b.expenseGroups.map(c => (c.id === id ? { ...c, compact } : c)),
      savingFlows: b.savingFlows.map(c => (c.id === id ? { ...c, compact } : c)),
    }));
  const deleteExpenseFlow = (id: string) => {
    removeCards(id);
    if (editingExpenseId === id) expenseEditor.clear();
  };
  // Done: the only link made is the one the user picked ("Paid by" an income).
  const confirmExpense = () =>
    expenseEditor.confirm(expense => {
      if (!expense.name.trim()) updateEditingExpense({ name: 'Expense' });
      updateBoard(b => setPayerLink(b, expense.id, expense.paidBy, true));
    });
  const cancelExpense = expenseEditor.cancel;
  const editExpense = (id: string) => {
    if (isBusyEditing) return;
    closeAddMode();
    const expense = expenseEditor.edit(id);
    if (!expense) return;
    setExpenseAmountText(expense.amount ? String(expense.amount) : '');
    focusOn(expense.position, EXPENSE_SIZE, EXPENSE_FOCUS_ZOOM);
  };

  // --- Manual linking ---
  // Dragging a card's connector orb onto another component links the two
  // (rules in linkComponents). The only automatic link is system key <-> income.
  const linkFromOrb = (fromId: string, at: { x: number; y: number }) => {
    // the component under the release point (cards carry data-component-id)
    const target = document
      .elementsFromPoint(at.x, at.y)
      .map(el => el.closest('[data-component-id]'))
      .find(Boolean);
    const toId = target?.getAttribute('data-component-id');
    if (!toId) return;
    const linked = linkComponents(board, fromId, toId);
    if (!linked) return;
    pushHistory();
    updateBoard(() => linked);
  };

  // --- Savings components ---
  const editingSaving = savingEditor.editing;
  const editingSavingId = savingEditor.editingId;
  const savingSuccess = savingEditor.success;
  const savingBeforeEdit = savingEditor.before;
  const updateEditingSaving = savingEditor.update;

  // New savings card beside the first income (or the system key). "Funded by"
  // starts on General income: no links are made for the user.
  const startSaving = () => {
    const position = findFreeSpot(SAVING_SIZE.width, SAVING_SIZE.height, incomeAnchor());
    savingEditor.start({
      id: `saving-flow-${crypto.randomUUID()}`, name: '', amount: 0, frequency: 'monthly', purpose: 'General', goal: null, fundedBy: null, position,
    });
    setSavingAmountText('');
    setSavingGoalText('');
    focusOn(position, SAVING_SIZE, SAVING_FOCUS_ZOOM);
  };
  const deleteSavingFlow = (id: string) => {
    removeCards(id);
    if (editingSavingId === id) savingEditor.clear();
  };
  // Done: the only link made is the one the user picked ("Funded by" an income).
  const confirmSaving = () =>
    savingEditor.confirm(saving => {
      if (!saving.name.trim()) updateEditingSaving({ name: 'Saving' });
      updateBoard(b => setPayerLink(b, saving.id, saving.fundedBy));
    });
  const cancelSaving = savingEditor.cancel;
  const editSaving = (id: string) => {
    if (isBusyEditing) return;
    closeAddMode();
    const saving = savingEditor.edit(id);
    if (!saving) return;
    setSavingAmountText(saving.amount ? String(saving.amount) : '');
    setSavingGoalText(saving.goal ? String(saving.goal) : '');
    focusOn(saving.position, SAVING_SIZE, SAVING_FOCUS_ZOOM);
  };

  // --- Expense groups ---
  const editingGroup = groupEditor.editing;
  const editingGroupId = groupEditor.editingId;
  const groupSuccess = groupEditor.success;
  const groupBeforeEdit = groupEditor.before;
  const updateEditingGroup = groupEditor.update;
  const updateGroupItem = (index: number, patch: Partial<ExpenseGroupItem>) => {
    if (!editingGroup) return;
    updateEditingGroup({ items: editingGroup.items.map((item, i) => (i === index ? { ...item, ...patch } : item)) });
  };
  const addGroupItem = () => {
    if (!editingGroup) return;
    updateEditingGroup({ items: [...editingGroup.items, { name: '', amount: 0, frequency: 'monthly' }] });
    setGroupAmountTexts(prev => [...prev, '']);
  };
  const removeGroupItem = (index: number) => {
    if (!editingGroup) return;
    updateEditingGroup({ items: editingGroup.items.filter((_, i) => i !== index) });
    setGroupAmountTexts(prev => prev.filter((_, i) => i !== index));
  };

  // New expense group beside the first income (or the system key), with one
  // empty line ready. No links made for the user.
  const startExpenseGroup = () => {
    setIsPickingExpenseKind(false);
    closeAddMode();
    const position = findFreeSpot(EXPENSE_GROUP_SIZE.width, EXPENSE_GROUP_SIZE.height, incomeAnchor());
    groupEditor.start({
      id: `expense-group-${crypto.randomUUID()}`, name: '', category: 'Subscriptions',
      items: [{ name: '', amount: 0, frequency: 'monthly' }], paidBy: null, position,
    });
    setGroupAmountTexts(['']);
    focusOn(position, EXPENSE_GROUP_SIZE, EXPENSE_FOCUS_ZOOM);
  };
  const deleteExpenseGroup = (id: string) => {
    removeCards(id);
    if (editingGroupId === id) groupEditor.clear();
  };
  // Done: drop empty lines, and the one link the user picked ("Paid by").
  const confirmGroup = () =>
    groupEditor.confirm(group => {
      const items = group.items.filter(item => item.name.trim() || item.amount > 0);
      updateEditingGroup({ name: group.name.trim() || 'Expenses', items });
      setGroupAmountTexts(items.map(item => (item.amount ? String(item.amount) : '')));
      updateBoard(b => setPayerLink(b, group.id, group.paidBy));
    });
  const cancelGroup = groupEditor.cancel;
  const editExpenseGroup = (id: string) => {
    if (isBusyEditing) return;
    closeAddMode();
    const group = groupEditor.edit(id);
    if (!group) return;
    setGroupAmountTexts(group.items.map(item => (item.amount ? String(item.amount) : '')));
    focusOn(group.position, EXPENSE_GROUP_SIZE, EXPENSE_FOCUS_ZOOM);
  };

  // Single expense, from the "single or group" screen.
  // A guest can't add groups of expenses: they're asked to sign up instead.
  const startGuardedExpenseGroup = () => {
    if (isGuest) {
      setIsPickingExpenseKind(false);
      setSignUpReason('limit');
      return;
    }
    startExpenseGroup();
  };
  const startSingleExpense = () => {
    setIsPickingExpenseKind(false);
    closeAddMode();
    startExpense();
  };


  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Picking System drops a Jumpstart Key in the middle of the current view,
  // zooms in on it, and switches the Command Center to naming it.
  // The other choices just close the list until their creation flows are built.
  const handleAddChoice = (id: AddOptionId) => {
    // a guest at the limit for this kind is asked to sign up instead
    if (id !== 'system' && lockedIds.includes(id)) {
      closeAddMode();
      setSignUpReason('limit');
      return;
    }
    if (id === 'expense') {
      // one more screen: a single expense, or a group of them
      setIsPickingExpenseKind(true);
      return;
    }
    closeAddMode();
    if (id === 'income') {
      startIncome();
      return;
    }
    if (id === 'saving') {
      startSaving();
      return;
    }
    if (id !== 'system') return;
    setPendingSnapshot(takeSnapshot());
    // On the center marker of the space, or beside existing cards if it's taken.
    const pos = findFreeSpot(JUMPSTART_KEY_SIZE.width, JUMPSTART_KEY_SIZE.height, {
      x: GRID_WIDTH / 2,
      y: GRID_HEIGHT / 2,
    });
    setJumpstartPos(pos);
    // The key links to an income component by default: auto-link the first one.
    const firstIncome = incomeFlows[0];
    if (firstIncome && !connections.some(c => c.from === JUMPSTART_KEY_ID && c.to === firstIncome.id)) {
      setConnections([...connections, { from: JUMPSTART_KEY_ID, to: firstIncome.id, color: SYSTEM_LINK_COLOR }]);
    }
    setSystemName('');
    const createdAt = new Date().toISOString();
    setSystemCreatedAt(createdAt);
    setIsNamingSystem(true);
    flyTo(pos.x + JUMPSTART_KEY_SIZE.width / 2, pos.y + JUMPSTART_KEY_SIZE.height / 2, SYSTEM_FOCUS_ZOOM);
  };

  // Initialize the view once saved cards have loaded: center the screen on
  // the middle of all the cards (or the grid's center if there are none).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isInitialized || !isDataLoaded) return;

    // Set canvas size to window size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let focusX = GRID_WIDTH / 2;
    let focusY = GRID_HEIGHT / 2;
    if (boardCards.length) {
      const minX = Math.min(...boardCards.map(c => c.x));
      const minY = Math.min(...boardCards.map(c => c.y));
      const maxX = Math.max(...boardCards.map(c => c.x + c.w));
      const maxY = Math.max(...boardCards.map(c => c.y + c.h));
      focusX = (minX + maxX) / 2;
      focusY = (minY + maxY) / 2;
    }

    // Screen center = panOffset + focus * zoom
    setPanOffset(clamp({
      x: canvas.width / 2 - focusX * zoom,
      y: canvas.height / 2 - focusY * zoom,
    }, zoom));
    setIsInitialized(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once after load
  }, [isInitialized, isDataLoaded, zoom]);

  // Sidebar stats and health for the active system (zero until a system exists).
  const stats = systemStats(board);
  const health = systemHealth(board);
  // Running the system: possible once there's a system, an income and an
  // expense. For now it opens the sidebar on the Results tab (results to come).
  const canRunSystem = canRun(board);
  // 'analyzing' while it runs (the status strip shows a gold-centered diamond
  // and "Analyzing..."), then 'done' (green success), then results open.
  const [runState, setRunState] = useState<'idle' | 'analyzing' | 'done'>('idle');
  // Log out: the latest changes go to the account first, then the board is cleared
  // from the screen (useBoardStorage does that once the session ends).
  const signOut = async () => {
    await storage.flush();
    await getBrowserSupabase()?.auth.signOut();
  };
  // Start over with a blank board, or open another saved system: whatever was
  // being edited, named or previewed is dropped with the old board.
  const [systemDialog, setSystemDialog] = useState<SystemDialogState | null>(null);
  const systemLimit = systemLimitFor(user);
  const resetWorkspace = () => {
    for (const editor of [incomeEditor, expenseEditor, savingEditor, groupEditor]) editor.clear();
    setIsNamingSystem(false);
    setIsConfirmingDelete(false);
    setOpenSolutionId(null);
    setRunCount(0); // Results goes back to its starting screen
    setIntroPending(false);
  };
  const startNewSystem = async (replace: boolean) => {
    await storage.startNew({ replace });
    resetWorkspace();
  };
  const openSavedSystem = async (id: string) => {
    if (await storage.openSystem(id)) resetWorkspace();
  };
  // Who's asked first: a guest (their system isn't saved) and an account that's at
  // its limit (a free one replaces its system, a subscribed one has to delete one).
  const onStartNew = () => {
    if (!user) setSystemDialog({ type: 'new-guest' });
    else if (storage.savedSystems.length >= systemLimit) setSystemDialog({ type: systemLimit > 1 ? 'new-full' : 'new-replace' });
    else startNewSystem(false);
  };
  const renameSavedSystem = async (id: string, name: string) => {
    const ok = await storage.renameSaved(id, name);
    if (ok && id === storage.savedSystemId) setSystemName(name); // the open one: its key shows the new name too
    return ok;
  };
  const deleteSavedSystem = async (id: string) => {
    const wasOpen = id === storage.savedSystemId;
    const ok = await storage.removeSaved(id);
    if (ok && wasOpen) resetWorkspace();
    return ok;
  };
  // Settings is its own page: the latest changes go to the account first (a guest's
  // board is already kept in the tab), so nothing is lost on the way.
  const openSettings = async () => {
    await storage.flush();
    router.push('/app/settings');
  };
  const onSave = () => {
    if (!user) setSignUpReason('save'); // also explains when accounts aren't set up yet
    else storage.saveNow();
  };

  // The plan wall: a guest who has used their run, or a free account its two, is asked
  // to choose (a guest: a free account or membership; see PlanChoice.tsx).
  const [planWall, setPlanWall] = useState<'guest' | 'free' | null>(null);
  const [wallNotice, setWallNotice] = useState<string | undefined>(undefined);
  const checkingRun = useRef(false);
  const closeWall = (answer: 'signup' | 'subscribe' | 'later') => {
    if (planWall) sendPrompt('wall', { answer, tags: [planWall] }, analysis); // which button, for learning
    setPlanWall(null);
    setWallNotice(undefined);
  };
  const wallSignUp = () => {
    closeWall('signup');
    setSignUpReason('runs');
  };
  // Subscribing: a guest makes an account first, then goes to checkout once their board is in it.
  const planAfterSignUp = useRef<BillingPlan | null>(null);
  const openingCheckout = useRef(false);
  const wallSubscribe = async (plan: BillingPlan) => {
    if (planWall === 'guest') {
      planAfterSignUp.current = plan;
      closeWall('subscribe');
      setSignUpReason('subscribe'); // a subscription needs an account
      return;
    }
    if (openingCheckout.current) return;
    openingCheckout.current = true;
    if (planWall) sendPrompt('wall', { answer: 'subscribe', tags: [planWall] }, analysis);
    setWallNotice('Opening checkout…');
    await storage.flush(); // we're about to leave the page
    const problem = await goToCheckout(plan, 'app');
    if (problem) setWallNotice(problem);
    openingCheckout.current = false;
  };
  useEffect(() => {
    const plan = planAfterSignUp.current;
    if (!plan || !storage.accountReady) return;
    planAfterSignUp.current = null;
    if (isSubscribed(user)) return; // they signed in to an account that already pays
    goToCheckout(plan, 'app').then(problem => { if (problem) router.push('/app/settings?checkout=failed'); });
  }, [storage.accountReady, user, router]);

  const runSystem = async () => {
    if (runState !== 'idle' || checkingRun.current) return;
    // Run limits (accounts only): a guest's run is counted in the tab, an account's in the database.
    if (hasAccounts && authReady && !RELAXED_RUN_LIMITS) {
      if (!user) {
        if (!guestHasRunsLeft()) {
          setPlanWall('guest');
          return;
        }
        countGuestRun();
      } else {
        checkingRun.current = true;
        const result = await consumeRun();
        checkingRun.current = false;
        if (result.ok && !result.allowed) {
          setPlanWall('free');
          return;
        }
        // (if it couldn't be checked, the run goes ahead: an outage shouldn't cost anyone a run)
      }
    }
    setRunState('analyzing');
    setTimeout(() => {
      setRunState('done');
      setTimeout(() => {
        setRunState('idle');
        setOpenSolutionId(null); // show the results, not a solution left open
        setRunCount(n => n + 1);
        countRun(); // the feedback prompts count runs (a number only)
        setIntroPending(true);
        setSidebarTab('results');
        setIsSidebarExpanded(true);
      }, RUN_SUCCESS_MS);
    }, RUN_ANALYZE_MS);
  };

  // Sterling's nudge in the Command Center: the one thing the system needs next.
  const nextStepMessage = nextStepFor(board);
  const createdLabel = systemCreatedAt
    ? (() => {
        const d = new Date(systemCreatedAt);
        return `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}, ${d.getFullYear()}`;
      })()
    : '—';
  // Undo is off while something is being filled in (finish or cancel it first).
  const canUndo = hasHistory && !isBusyEditing;
  // Cmd/Ctrl+Z, except while typing in a field
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.key.toLowerCase() !== 'z') return;
      const el = e.target as HTMLElement;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable) return;
      if (!canUndo) return;
      e.preventDefault();
      undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // --- Cut mode ---
  // The scissors button in the Command Center's button column. The screen dims
  // except for the connection lines; clicking a line cuts it. Escape or the
  // button again leaves cut mode.
  const { isCutMode, toggle: toggleCutMode, hoveredCut, setHoveredCut } = useCutMode();
  const cutConnection = (index: number) => {
    pushHistory();
    updateBoard(b => cutLink(b, index));
    setHoveredCut(null);
  };

  // Path of a connection line between its two components' centers.
  const connectionPath = (conn: { from: string; to: string; color: string }) => pathBetween(board, conn);

  return (
    <div
      className={`relative w-full h-screen bg-white dark:bg-gray-950 overflow-hidden ${isPanning ? 'cursor-grabbing' : ''}`}
      onMouseDownCapture={(e) => {
        // middle button (or left click while Space is held) over the grid -
        // empty space or cards - pans the screen; panels like the sidebar and
        // Command Center are left alone
        if (!(e.button === 1 || (e.button === 0 && isSpaceHeld))) return;
        if (!(e.target as HTMLElement).closest('[data-grid-surface]')) return;
        e.preventDefault(); // no browser autoscroll
        e.stopPropagation(); // and no card drag
        startPan(e);
      }}
    >
      {/* While Space is held, show a grab hand over the grid (cards included) */}
      {isSpaceHeld && !isPanning && <style>{'[data-grid-surface], [data-grid-surface] * { cursor: grab !important; }'}</style>}
      <canvas
        ref={canvasRef}
        data-grid-surface
        onMouseDown={handleGridMouseDown}
        onWheel={handleWheel}
      />

      {/* Selection window being drawn */}
      {marquee && (
        <div
          className="pointer-events-none fixed z-40 border border-dashed border-blue bg-blue/10"
          style={{
            left: Math.min(marquee.x1, marquee.x2),
            top: Math.min(marquee.y1, marquee.y2),
            width: Math.abs(marquee.x2 - marquee.x1),
            height: Math.abs(marquee.y2 - marquee.y1),
          }}
        />
      )}

      {/* Main Menu - expandable sidebar */}
      <LeftSidebar isSidebarExpanded={isSidebarExpanded} setIsSidebarExpanded={setIsSidebarExpanded} isSidebarHovered={isSidebarHovered} setIsSidebarHovered={setIsSidebarHovered} sidebarTab={sidebarTab} setSidebarTab={setSidebarTab} hasSystem={hasSystem} systemName={systemName} isNamingSystem={isNamingSystem} isConfirmingDelete={isConfirmingDelete} setIsConfirmingDelete={setIsConfirmingDelete} cancelDelete={cancelDelete} deleteSystem={deleteSystem} pushHistory={pushHistory} systemComponentIds={systemComponentIds} createdLabel={createdLabel} health={health} nextStep={nextStepMessage} stats={stats} savedSystems={storage.savedSystems} activeSystemId={storage.savedSystemId} isSignedIn={!!user} isLoadingSaved={!!user && !storage.accountReady && !storage.conflict} canStartNew={boardHasContent(board)} onStartNew={onStartNew} onOpenSaved={openSavedSystem} onOpenSettings={openSettings} onRenameSaved={(system: SavedSystem) => setSystemDialog({ type: 'rename', id: system.id, name: system.name })} onDeleteSaved={(system: SavedSystem) => setSystemDialog({ type: 'delete', id: system.id, name: system.name, isOpen: system.id === storage.savedSystemId })} systemLimit={systemLimit} accountsOn={hasAccounts && authReady} onSignIn={() => setSignUpReason('login')} onSignUp={() => setSignUpReason('result')} onSignOut={() => setConfirmingLogout(true)} openSolutionId={openSolutionId} onOpenSolution={openSolution} resultsIntroId={runCount} introPending={introPending} setIntroPending={setIntroPending} analysis={analysis} />

      {/* Canvas-synchronized layer for square workspace */}
      <div
        data-grid-surface
        className="absolute inset-0 pointer-events-none"
        style={{
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
          transformOrigin: '0 0'
        }}
      >
        {/* Center marker: the middle of the whole space, where things start.
            An 8-bit plus of small gray squares; sits under everything. */}
        <CenterMarker x={GRID_WIDTH / 2} y={GRID_HEIGHT / 2} />

        {/* Connection lines */}
        <ConnectionLines connections={connections} connectionPath={connectionPath} />

        {/* Income components. Drag by anywhere but their buttons. */}
        {incomeFlows.map(income => (
          <div
            key={income.id}
            className="absolute pointer-events-auto cursor-grab active:cursor-grabbing select-none"
            style={{ left: income.position.x, top: income.position.y }}
            onMouseDown={e => handleComponentMouseDown(e, income.id)}
            data-component-id={income.id}
          >
            <IncomeFlowCard
              source={income.source}
              payAmount={income.payAmount}
              frequency={income.frequency}
              editing={editingIncomeId === income.id}
              onDelete={() => { pushHistory(); deleteIncomeFlow(income.id); }}
              onEdit={() => editIncome(income.id)}
              onConnectEnd={at => linkFromOrb(income.id, at)}
              // the funnel follows what the income pays for: flat until an
              // expense or saving is on the board (see incomeShares)
              shaped={incomeShares(projectedBoard ?? board, income.id) !== null}
              shares={incomeShares(projectedBoard ?? board, income.id) ?? undefined}
              compareShares={projectedBoard ? incomeShares(board, income.id) ?? undefined : undefined}
            />
          </div>
        ))}

        {/* Expense components. Drag by anywhere but their buttons. */}
        {expenseFlows.map(expense => (
          <div
            key={expense.id}
            className="absolute pointer-events-auto cursor-grab active:cursor-grabbing select-none"
            style={{ left: expense.position.x, top: expense.position.y }}
            onMouseDown={e => handleComponentMouseDown(e, expense.id)}
            data-component-id={expense.id}
          >
            <ExpenseCard
              name={expense.name}
              amount={expense.amount}
              frequency={expense.frequency}
              category={expense.category ?? 'Other'}
              paidBy={incomeName(expense.paidBy)}
              monthlyIncome={monthlyIncomeTotal}
              editing={editingExpenseId === expense.id}
              compact={expense.compact}
              onCompact={compact => { pushHistory(); setCompact(expense.id, compact); }}
              onEdit={() => editExpense(expense.id)}
              onDelete={() => { pushHistory(); deleteExpenseFlow(expense.id); }}
              onConnectEnd={at => linkFromOrb(expense.id, at)}
            />
          </div>
        ))}

        {/* Savings components. Drag by anywhere but their buttons. */}
        {savingFlows.map(saving => (
          <div
            key={saving.id}
            className="absolute pointer-events-auto cursor-grab active:cursor-grabbing select-none"
            style={{ left: saving.position.x, top: saving.position.y }}
            onMouseDown={e => handleComponentMouseDown(e, saving.id)}
            data-component-id={saving.id}
          >
            <SavingsFlowCard
              name={saving.name}
              purpose={saving.purpose}
              amount={saving.amount}
              frequency={saving.frequency}
              goal={saving.goal}
              fundedBy={incomeName(saving.fundedBy)}
              monthlyIncome={monthlyIncomeTotal}
              editing={editingSavingId === saving.id}
              compact={saving.compact}
              onCompact={compact => { pushHistory(); setCompact(saving.id, compact); }}
              onEdit={() => editSaving(saving.id)}
              onDelete={() => { pushHistory(); deleteSavingFlow(saving.id); }}
              onConnectEnd={at => linkFromOrb(saving.id, at)}
            />
          </div>
        ))}
        {/* Expense groups. Drag by anywhere but their buttons. */}
        {expenseGroups.map(group => (
          <div
            key={group.id}
            className="absolute pointer-events-auto cursor-grab active:cursor-grabbing select-none"
            style={{ left: group.position.x, top: group.position.y }}
            onMouseDown={e => handleComponentMouseDown(e, group.id)}
            data-component-id={group.id}
          >
            <ExpenseGroupCard
              name={group.name}
              category={group.category}
              items={group.items}
              paidBy={incomeName(group.paidBy)}
              monthlyIncome={monthlyIncomeTotal}
              editing={editingGroupId === group.id}
              compact={group.compact}
              onCompact={compact => { pushHistory(); setCompact(group.id, compact); }}
              onEdit={() => editExpenseGroup(group.id)}
              onDelete={() => { pushHistory(); deleteExpenseGroup(group.id); }}
              onConnectEnd={at => linkFromOrb(group.id, at)}
            />
          </div>
        ))}

        {/* The open solution's suggested edit: the card dimmed, a copy beside it */}
        {activeSolution && (
          <SuggestedEdit board={board} solution={activeSolution} monthlyIncome={monthlyIncomeTotal} incomeName={incomeName} />
        )}

        {/* Selected components: a blue outline around each */}
        {selectableCards
          .filter(card => selectedIds.has(card.id))
          .map(card => (
            <div
              key={`selected-${card.id}`}
              className='absolute z-10 rounded-xl border-2 border-blue pointer-events-none shadow-[0_0_0_4px_rgba(13,110,253,0.15)]'
              style={{ left: card.x - 6, top: card.y - 6, width: card.w + 12, height: card.h + 12 }}
            />
          ))}

        {/* While confirming a system delete: red glowing outline around the key
            and every connected component that would be deleted with it */}
        {isConfirmingDelete && boardCards
          .filter(card => card.id === JUMPSTART_KEY_ID || systemComponentIds.has(card.id))
          .map(card => (
            <div
              key={`delete-glow-${card.id}`}
              className='absolute z-10 rounded-xl border-2 border-red-500 pointer-events-none animate-pulse shadow-[0_0_24px_6px_rgba(239,68,68,0.45)]'
              style={{ left: card.x - 6, top: card.y - 6, width: card.w + 12, height: card.h + 12 }}
            />
          ))}

        {/* Jumpstart Key: appears once the user picks System in the Command Center */}
        {jumpstartPos && (
          <div
            className="absolute pointer-events-auto cursor-grab active:cursor-grabbing select-none"
            style={{ left: jumpstartPos.x, top: jumpstartPos.y }}
            onMouseDown={e => handleComponentMouseDown(e, JUMPSTART_KEY_ID)}
            data-component-id={JUMPSTART_KEY_ID}
          >
            <JumpstartKey systemName={systemName} editing={isNamingSystem} connectedCount={systemComponentIds.size} />
          </div>
        )}

      </div>


      {/* Cut mode: dim everything, then redraw just the connection lines on top.
          Lines highlight on hover and are cut on click. Panning and zooming
          still work on the dimmed area (middle button to pan). */}
      {isCutMode && (
        <CutOverlay connections={connections} connectionPath={connectionPath} hoveredCut={hoveredCut} setHoveredCut={setHoveredCut} cutConnection={cutConnection} handleWheel={handleWheel} panOffset={panOffset} zoom={zoom} />
      )}

      {/* Right side: a column of round buttons on the left exterior of the
          static white panel */}
      <div
        className={`absolute flex items-start gap-3 pointer-events-auto select-none touch-none ${commandCenter.position ? '' : 'top-8 right-4'} ${commandCenter.isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={commandCenter.position ? { left: commandCenter.position.x, top: commandCenter.position.y } : undefined}
        {...commandCenter.handlers}
      >
        <ButtonColumn onAdd={onAdd} showAddList={showAddList} isCutMode={isCutMode} toggleCutMode={toggleCutMode} undo={undo} canUndo={canUndo} onSave={onSave} saveState={storage.saveState} />
        {/* Static white panel with a light gray panel of equal width popping
            up from behind its top edge */}
        <div className="relative w-[320px] mt-10">
          <StatusStrip runState={runState} isCreating={isCreating} commandCenter={commandCenter} />
          {editingGroup ? (
            <ExpenseGroupForm editingGroup={editingGroup} groupBeforeEdit={groupBeforeEdit} groupSuccess={groupSuccess} updateEditingGroup={updateEditingGroup} updateGroupItem={updateGroupItem} addGroupItem={addGroupItem} removeGroupItem={removeGroupItem} cancelGroup={cancelGroup} confirmGroup={confirmGroup} groupAmountTexts={groupAmountTexts} setGroupAmountTexts={setGroupAmountTexts} incomeFlows={incomeFlows} />
          ) : isPickingExpenseKind ? (
            <ExpenseKindPicker startSingleExpense={startSingleExpense} startExpenseGroup={startGuardedExpenseGroup} groupLocked={isGuest} setIsPickingExpenseKind={setIsPickingExpenseKind} />
          ) : editingSaving ? (
            <SavingsForm editingSaving={editingSaving} savingBeforeEdit={savingBeforeEdit} savingSuccess={savingSuccess} updateEditingSaving={updateEditingSaving} cancelSaving={cancelSaving} confirmSaving={confirmSaving} savingAmountText={savingAmountText} setSavingAmountText={setSavingAmountText} savingGoalText={savingGoalText} setSavingGoalText={setSavingGoalText} incomeFlows={incomeFlows} />
          ) : editingExpense ? (
            <ExpenseForm editingExpense={editingExpense} expenseBeforeEdit={expenseBeforeEdit} expenseSuccess={expenseSuccess} updateEditingExpense={updateEditingExpense} cancelExpense={cancelExpense} confirmExpense={confirmExpense} expenseAmountText={expenseAmountText} setExpenseAmountText={setExpenseAmountText} incomeFlows={incomeFlows} />
          ) : editingIncome ? (
            <IncomeForm editingIncome={editingIncome} incomeBeforeEdit={incomeBeforeEdit} incomeSuccess={incomeSuccess} updateEditingIncome={updateEditingIncome} cancelIncome={cancelIncome} confirmIncome={confirmIncome} incomeAmountText={incomeAmountText} setIncomeAmountText={setIncomeAmountText} />
          ) : isNamingSystem ? (
            <SystemNamingForm systemName={systemName} setSystemName={setSystemName} namingSuccess={namingSuccess} confirmNaming={confirmNaming} cancelNaming={cancelNaming} />
          ) : showAddList ? (
            <AddList addInputRef={addInputRef} hasSystem={hasSystem} addQuery={addQuery} setAddQuery={setAddQuery} closeAddMode={closeAddMode} addResults={addResults} handleAddChoice={handleAddChoice} lockedIds={lockedIds} nextStepMessage={nextStepMessage} canRunSystem={canRunSystem} runSystem={runSystem} runState={runState} />
          ) : (
            <CommandCenterIdle hasSystem={hasSystem} />
          )}
        </div>
      </div>

      {/* Sign up / sign in: after the free runs, or when a guest tries to save */}
      {signUpReason && (
        <SignUpPrompt
          reason={signUpReason}
          onClose={() => { planAfterSignUp.current = null; setSignUpReason(null); }}
          // the board moves into their account on its own (useBoardStorage)
          onSignedIn={() => setSignUpReason(null)}
        />
      )}

      {/* Signed in with a system on screen and one already saved: keep one */}
      {storage.conflict && <SystemConflict onKeep={storage.resolveConflict} />}

      {/* Starting a new system, renaming and deleting ask first */}
      {systemDialog && (
        <SystemDialog
          dialog={systemDialog}
          limit={systemLimit}
          onClose={() => setSystemDialog(null)}
          onStartNew={startNewSystem}
          onSignUp={() => { setSystemDialog(null); setSignUpReason('save'); }}
          onRename={renameSavedSystem}
          onDelete={deleteSavedSystem}
        />
      )}

      {/* Out of free runs: choose how to keep going */}
      {planWall && (
        <PlanWall
          variant={planWall}
          notice={wallNotice}
          onSignUp={wallSignUp}
          onSubscribe={wallSubscribe}
          onClose={() => closeWall('later')}
        />
      )}

      {/* Log out asks first */}
      {confirmingLogout && (
        <LogOutConfirm
          onCancel={() => setConfirmingLogout(false)}
          onConfirm={async () => {
            await signOut();
            setConfirmingLogout(false);
          }}
        />
      )}

      {/* Minimap - bottom right */}
      <Minimap
        cards={boardCards}
        center={{ x: centerX, y: centerY }}
        panOffset={panOffset}
        zoom={zoom}
        onPan={offset => setPanOffset(clamp(offset, zoom))}
      />
    </div>
  );
}
