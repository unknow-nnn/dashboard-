document.addEventListener("DOMContentLoaded", () => {
    // --- Resizable Split Layout Logic ---
    const gutter = document.getElementById('resizeGutter');
    const splitLayout = document.querySelector('.split-layout');
    
    if(gutter && splitLayout) {
        let isResizing = false;

        gutter.addEventListener('mousedown', (e) => {
            isResizing = true;
            document.body.style.cursor = 'col-resize';
            // Disable selection while dragging
            document.body.style.userSelect = 'none';
        });

        let rafId = null;

        document.addEventListener('mousemove', (e) => {
            if (!isResizing) return;
            
            // Calculate percentage based on container width
            const containerRect = splitLayout.getBoundingClientRect();
            const x = e.clientX - containerRect.left;
            
            // Grid column track logic: x pixels (Project), 8px (Gutter), Remaining (Tasks)
            // Enforce min width for project (e.g. 400px) and tasks (e.g. 250px)
            const minLeft = 400;
            const minRight = 250;
            const availableWidth = containerRect.width - 8; // minus gutter
            
            if (x > minLeft && (availableWidth - x) > minRight) {
                 const totalWidth = containerRect.width;
                 const leftPercent = (x / totalWidth) * 100;
                 const gutterWidth = (8 / totalWidth) * 100;
                 // Use percentage-based columns for fluidity
                 splitLayout.style.gridTemplateColumns = `${leftPercent}% 8px 1fr`;
            }
        });

        document.addEventListener('mouseup', () => {
            if (isResizing) {
                isResizing = false;
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
        });
    }

    // --- Task Logic ---
    const taskContainer = document.getElementById("taskListContainer");
    
    // Dropdown Elements
    const dropdownTrigger = document.getElementById('dropdownTrigger');
    const dropdownMenu = document.getElementById('dropdownMenu');
    const dropdownItems = document.querySelectorAll('.dropdown-item');
    const currentFilterText = document.getElementById('currentFilterText');
    let currentFilter = 'daily'; // Default
    
    // Initial Data
    const tasksData = {
        daily: [
            { id: 1, title: 'Project Beta', desc: 'Finalize Presentation Slides', badge: 'High', time: '09:00 PM', deadline: "2026-02-12T21:00:00+05:30", checked: false, assignees: ['Alex', 'Sarah'] },
            { id: 2, title: 'Project Alpha', desc: 'Respond to Client Emails', badge: 'Med', time: '08:00 AM', deadline: "2026-02-22T08:00:00+05:30", checked: false, assignees: ['David'] },
            { id: 3, title: 'Website Redesign', desc: 'Update Social Media Profiles', badge: 'Low', time: '12:00 AM', deadline: "2026-02-28T00:00:00+05:30", checked: false, assignees: ['Mike'] },
            { id: 101, title: "Fix Login Bug", desc: "Resolve issue #45", badge: "High", time: "09:00 PM", deadline: "2026-02-28T21:00:00+05:30", checked: false, assignees: ["Sam", "Chris"] }, // 8.5h -> Yellow
            { id: 102, title: "Deploy to Production", desc: "Release version 2.4", badge: "High", time: "02:30 PM", deadline: "2026-03-02T14:30:00+05:30", checked: false, assignees: ["Alex"] }, // 2 days -> Green
            { id: 103, title: "Approve Timesheets", desc: "Review team hours", badge: "Med", time: "04:00 PM", deadline: "2026-03-01T15:00:00+05:30", checked: false, assignees: ["Manager"] }, // 1.1 days -> Yellow
            { id: 104, title: "Code Review", desc: "Checkout PR #119", badge: "Low", time: "05:00 PM", deadline: "2026-03-01T17:00:00+05:30", checked: false, assignees: ["Mike"] },
            { id: 105, title: "Sync with Backend", desc: "Finalize JSON schemas", badge: "Med", time: "Completed", deadline: null, checked: true, assignees: ["Sarah", "Chris"] },
            { id: 106, title: "UI Redesign Mockups", desc: "Create dashboard sketches", badge: "High", time: "Completed", deadline: null, checked: true, assignees: ["Design Team"] }
        ],
        weekly: [
            { id: 4, title: "Weekly Sync", desc: "Progress report", badge: "High", time: "Mon 9 AM", deadline: "2026-03-02T09:00:00+05:30", checked: false, assignees: ["Team"] }, // 1.8 days -> Yellow
            { id: 5, title: "Expense Report", desc: "Last month", badge: "Med", time: "Tue 5 PM", deadline: "2026-03-03T17:00:00+05:30", checked: false, assignees: ["You"] }, // 3 days -> Green
            { id: 107, title: "Project Alpha Handoff", desc: "Handover to QA", badge: "High", time: "Wed 2 PM", deadline: "2026-03-04T14:00:00+05:30", checked: false, assignees: ["Dev Team"] }, // 4 days -> Green
            { id: 108, title: "All Hands Meeting", desc: "Quarterly updates", badge: "Med", time: "Fri 4 PM", deadline: "2026-03-06T16:00:00+05:30", checked: false, assignees: ["Company"] }
        ],
        monthly: [
            { id: 6, title: "Q3 Review", desc: "Assessment", badge: "High", time: "Oct 1", deadline: "2026-10-01T09:00:00+05:30", checked: false, assignees: ["Manager", "Lead"] },
            { id: 109, title: "Renew SSL Certificates", desc: "Prod environment", badge: "High", time: "Oct 15", deadline: "2026-10-15T09:00:00+05:30", checked: false, assignees: ["IT Dept"] }
        ],
        yearly: [
            { id: 7, title: "Annual Review", desc: "Performance discussion", badge: "High", time: "Dec 15", deadline: "2026-12-15T09:00:00+05:30", checked: false, assignees: ["Manager", "You"] },
            { id: 110, title: "Financial Audit", desc: "Year-end closing", badge: "High", time: "Dec 20", deadline: "2026-12-20T09:00:00+05:30", checked: false, assignees: ["Finance Dept"] }
        ],
        other: [
            { id: 8, title: "Miscellaneous Task", desc: "Uncategorized item", badge: "Low", time: "No Deadline", deadline: null, checked: false, assignees: ["Anyone"] }
        ]
    };
    
    // Moved here to be accessible by HR Corner Logic
    const mandatoryPolicies = [
        {
            id: 1,
            title: "Employment Basics",
            version: "v2.0 - 2026",
            content: `
                <h3>1. Employment Basics</h3>
                <p><strong>Effective Date:</strong> 1 January 2026</p>
                <p>This policy applies to all employees, trainees, and staff members of the organization.</p>
                <ul>
                    <li><strong>Probation Period:</strong> All new joinees will undergo a mandatory 3-month probation period.</li>
                    <li><strong>Leave During Probation:</strong> No paid or unpaid leave is allowed during the probation period except in medical emergencies (requires valid proof).</li>
                </ul>
                <p>By accepting this, you acknowledge that you have read and understood the terms regarding your employment status and probation requirements.</p>
                <br><br><br><br><br><!-- Spacer for scroll demo -->
                <p><em>End of Section 1.</em></p>
            `,
            accepted: false
        },
        {
            id: 2,
            title: "Work Schedule",
            version: "v1.5",
            content: `
                <h3>2. Work Schedule & Timings</h3>
                <p>Standard working hours are 9 hours per day.</p>
                <ul>
                    <li><strong>Lunch Break:</strong> 1:30 PM – 2:00 PM</li>
                    <li><strong>Tea Break:</strong> 4:00 PM – 4:15 PM</li>
                </ul>
                <h4>Late Arrival Policy</h4>
                <p>We provide a 10-minute grace period for late arrivals. However, consistency is key.</p>
                <ul>
                    <li>3 Late Marks in a month will result in a <strong>Half-day Salary Deduction</strong>.</li>
                </ul>
                <h4>Monthly Meeting</h4>
                <p>The 4th Saturday of every month is a mandatory working day for the Monthly General Meeting. All other Saturdays are off unless specified otherwise by your manager.</p>
                <br><br><br><br><br><!-- Spacer for scroll demo -->
                <p><em>End of Section 2.</em></p>
            `,
            accepted: false
        },
        {
            id: 3,
            title: "Salary & Compensation",
            version: "v1.2",
            content: `
                <h3>3. Salary & Compensation</h3>
                <p>Your salary will be credited between the <strong>12th and 15th</strong> of every month.</p>
                <ul>
                    <li><strong>Arrears:</strong> Any arrears or pending dues will be processed on the 25th of the month.</li>
                    <li><strong>Deductions:</strong> Statutory deductions like PF, TDS, and ESIC are applicable as per government norms.</li>
                    <li><strong>Appraisals:</strong> Compensation increases are strictly performance-based and subject to the biannual review cycle.</li>
                </ul>
                <br><br><br><br><br><!-- Spacer for scroll demo -->
                <p><em>End of Section 3.</em></p>
            `,
            accepted: false
        },
        {
            id: 4,
            title: "Leave Policy",
            version: "v3.0",
            content: `
                <h3>Leave Entitlements</h3>
                <p>Employees are eligible for the following leaves after confirmation:</p>
                <ul>
                    <li><strong>Annual Paid Leaves:</strong> 12 per year (1 per month accrued).</li>
                    <li><strong>Sick Leaves:</strong> 6 per year (Medical certificate required for >2 days).</li>
                    <li><strong>Maternity Leave:</strong> 26 Weeks (As per Maternity Benefit Act).</li>
                </ul>
                <h4>Unapproved Leaves</h4>
                <p>Any leave taken without prior approval will be treated as Leave Without Pay (LWP) and may attract a penalty deduction of 1.5x or 2x the daily salary depending on the impact on project deliverables.</p>
                <br><br><br><br><br><!-- Spacer for scroll demo -->
                <p><em>End of Section 4.</em></p>
            `,
            accepted: false
        }
    ];

    function renderTasks(type) {
        taskContainer.innerHTML = "";
        const tasks = tasksData[type] || [];
        
        // Progress Calc
        const total = tasks.length;
        const completed = tasks.filter(t => t.checked).length;
        const percent = total > 0 ? Math.round((completed/total)*100) : 0;
        
        document.getElementById('progressText').textContent = `${completed}/${total} Completed`;
        document.getElementById('progressPercentage').textContent = `${percent}%`;
        document.getElementById('taskProgressFill').style.width = `${percent}%`;

        if (tasks.length === 0) {
            taskContainer.innerHTML = `<div style="text-align:center; padding:2rem; color:#888">No tasks.</div>`;
            return;
        }

        tasks.forEach((task) => {
            const el = document.createElement("div");
            el.draggable = true;
            
            // Classes
            const badgeClass = task.badge.toLowerCase() === 'high' ? 'high' : task.badge.toLowerCase() === 'med' ? 'medium' : 'low';
            
            // Priority colors based on Time Left
            let priorityClass = 'priority-green'; // Default
            if (task.checked || task.time === 'Completed' || task.time === 'No Deadline') {
                priorityClass = 'priority-green';
            } else if (task.deadline) {
                const now = new Date();
                const taskDate = new Date(task.deadline);
                const diffHours = (taskDate - now) / (1000 * 60 * 60);
                
                if (diffHours < 3) priorityClass = 'priority-red';
                else if (diffHours < 6) priorityClass = 'priority-orange';
                else if (diffHours < 48) priorityClass = 'priority-yellow'; // less than 1 day or 1-2 days
                else priorityClass = 'priority-green'; // 2 days or more
            }

            const doneClass = task.checked ? "completed" : "";
            
            el.className = `task-item ${priorityClass}`;
            
            // Icons for badges
            const badgeIcon = task.badge.toLowerCase() === 'high' ? '<i class="fa-solid fa-fire"></i>' : 
                             task.badge.toLowerCase() === 'med' ? '<i class="fa-solid fa-bolt"></i>' : 
                             '<i class="fa-solid fa-leaf"></i>';
            
            // Process Assignees
            let assigneeDisplay = 'Unassigned';
            if (task.assignees && task.assignees.length > 0) {
                // Show all members as requested
                assigneeDisplay = task.assignees.join(', ');
            } else if (task.assignee) {
                // Fallback for backward compatibility
                assigneeDisplay = task.assignee;
            }

            el.innerHTML = `
                <div class="task-card-inner">
                    <div class="task-card-left">
                        <div class="task-check">
                            <input type="checkbox" id="t-${task.id}" ${task.checked ? 'checked' : ''}>
                            <label for="t-${task.id}"></label>
                        </div>
                        <div class="task-content">
                            <h4 class="${doneClass} task-title-display" style="font-weight: 700; color: #1e293b; margin-bottom: 4px;">${task.title}</h4>
                            <p class="${doneClass} task-desc-display" style="font-size: 0.85rem; color: #64748b; line-height: 1.4;"><i class="fa-solid fa-align-left" style="color:#94a3b8; margin-right:4px;"></i>${task.desc}</p>
                        </div>
                    </div>
                    <div class="task-card-right">

                        <span class="time">${task.time === 'Completed' || task.checked ? '<i class="fa-solid fa-check-circle" style="color:#10b981;"></i>' : '<i class="fa-regular fa-clock"></i>'} ${task.time.replace(/<[^>]*>?/gm, '').trim()}</span>
                        <div class="task-actions">
                            <button class="extend-btn" title="Extend Deadline">
                                <i class="fa-regular fa-calendar"></i> Extend
                            </button>
                            <button class="done-btn" title="${task.checked ? 'Mark as Pending' : 'Mark as Done'}">
                                <i class="fa-solid ${task.checked ? 'fa-rotate-left' : 'fa-check'}"></i> ${task.checked ? 'Undo' : 'Done'}
                            </button>
                        </div>
                    </div>
                </div>
            `;

            // Drag Events
            el.addEventListener('dragstart', () => el.classList.add('dragging'));
            el.addEventListener('dragend', () => el.classList.remove('dragging'));

            // Extend Deadline Event
            const extBtn = el.querySelector('.extend-btn');
            if(extBtn) {
                extBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    openExtendModal(task, type);
                });
            }

            // Done/Toggle Event
            const doneBtn = el.querySelector('.done-btn');
            if(doneBtn) {
                doneBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    task.checked = !task.checked;
                    renderTasks(type);
                });
            }

            // Check Event
            const cb = el.querySelector('input');
            cb.addEventListener('change', (e) => {
                task.checked = e.target.checked;
                renderTasks(type); // Re-render to update progress and styles
            });

            taskContainer.appendChild(el);
        });

        // Re-apply status filter after each render
        applyMyTaskStatusFilter();
    }

    // ── My Tasks Status Filter ──────────────────────────────────────────────
    let myTaskStatusFilter = 'all'; // current active filter

    function applyMyTaskStatusFilter() {
        const items = taskContainer.querySelectorAll('.task-item');
        items.forEach(item => {
            if (myTaskStatusFilter === 'all') {
                item.classList.remove('mytask-hidden');
                return;
            }
            const isDone   = item.querySelector('input[type="checkbox"]')?.checked;
            // Detect "in progress": not done and has a time that isn't "Completed" / "No Deadline"
            const timeEl   = item.querySelector('.time');
            const timeText = timeEl ? timeEl.textContent.trim().toLowerCase() : '';
            const isCompleted = isDone || timeText === 'completed';
            const isPending   = !isCompleted;

            if (myTaskStatusFilter === 'done') {
                item.classList.toggle('mytask-hidden', !isCompleted);
            } else if (myTaskStatusFilter === 'pending') {
                item.classList.toggle('mytask-hidden', !isPending);
            } else if (myTaskStatusFilter === 'inprogress') {
                // "In progress" = not done but has a real deadline
                const isInProgress = !isCompleted && timeText !== '' && timeText !== 'no deadline';
                item.classList.toggle('mytask-hidden', !isInProgress);
            } else {
                item.classList.remove('mytask-hidden');
            }
        });
    }

    (function initMyTaskStatusFilter() {
        const filterBtn   = document.getElementById('taskStatusFilterBtn');
        const filterPanel = document.getElementById('taskStatusFilterPanel');
        const filterText  = document.getElementById('taskStatusFilterText');

        if (!filterBtn || !filterPanel) return;

        // Toggle panel open/close
        filterBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = filterPanel.classList.contains('mytask-panel-open');
            if (isOpen) {
                filterPanel.classList.remove('mytask-panel-open');
                filterBtn.classList.remove('mytask-open');
            } else {
                filterPanel.classList.add('mytask-panel-open');
                filterBtn.classList.add('mytask-open');
            }
        });

        // Option selection
        const options = filterPanel.querySelectorAll('.mytask-filter-option');
        options.forEach(opt => {
            opt.addEventListener('click', () => {
                options.forEach(o => o.classList.remove('active'));
                opt.classList.add('active');

                myTaskStatusFilter = opt.getAttribute('data-status');
                const label = opt.querySelector('span:not(.mytask-filter-dot)')?.textContent || 'All';
                if (filterText) filterText.textContent = myTaskStatusFilter === 'all' ? 'All' : label;

                applyMyTaskStatusFilter();

                // Close panel with slight delay so checkmark animation plays
                setTimeout(() => {
                    filterPanel.classList.remove('mytask-panel-open');
                    filterBtn.classList.remove('mytask-open');
                }, 200);
            });
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!filterBtn.contains(e.target) && !filterPanel.contains(e.target)) {
                filterPanel.classList.remove('mytask-panel-open');
                filterBtn.classList.remove('mytask-open');
            }
        });
    })();

    // Dropdown Logic (kept for back-compat, panel is hidden)
    if (dropdownTrigger && dropdownMenu) {
        dropdownItems.forEach(item => {
            item.addEventListener('click', () => {
                dropdownItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                const filter = item.getAttribute('data-filter');
                currentFilter = filter;
                if (currentFilterText) currentFilterText.textContent = item.textContent;
                renderTasks(filter);
                dropdownMenu.classList.remove('visible');
                dropdownTrigger.classList.remove('active');
            });
        });
    }

    // ── My Tasks Period Dropdown ──────────────────────────────────────────────
    const periodBtn = document.getElementById('myTasksPeriodBtn');
    const periodPanel = document.getElementById('myTasksPeriodPanel');
    const periodText = document.getElementById('myTasksPeriodText');
    const periodOptions = document.querySelectorAll('.mytask-period-option');

    if (periodBtn && periodPanel) {
        periodBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isHidden = periodPanel.style.visibility === 'hidden' || periodPanel.style.visibility === '';
            if (isHidden) {
                periodPanel.style.visibility = 'visible';
                periodPanel.style.opacity = '1';
                periodPanel.style.transform = 'translateY(0)';
            } else {
                periodPanel.style.opacity = '0';
                periodPanel.style.transform = 'translateY(-10px)';
                setTimeout(() => {
                    periodPanel.style.visibility = 'hidden';
                }, 300);
            }
        });

        periodOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                // Handle checkmark visibility and active class
                periodOptions.forEach(o => {
                    o.classList.remove('tl-option-active');
                    const check = o.querySelector('.tl-checkmark');
                    if(check) check.style.display = 'none';
                });
                opt.classList.add('tl-option-active');
                const activeCheck = opt.querySelector('.tl-checkmark');
                if(activeCheck) activeCheck.style.display = 'inline-block';
                
                const filter = opt.getAttribute('data-filter');
                currentFilter = filter;
                if (periodText) periodText.textContent = opt.querySelector('span').textContent;
                
                renderTasks(filter);
                
                setTimeout(() => {
                    periodPanel.style.opacity = '0';
                    periodPanel.style.transform = 'translateY(-10px)';
                    setTimeout(() => {
                        periodPanel.style.visibility = 'hidden';
                    }, 300);
                }, 150);
            });
            
            // Add hover effect
            opt.addEventListener('mouseenter', () => {
                opt.style.background = '#f8fafc';
            });
            opt.addEventListener('mouseleave', () => {
                opt.style.background = 'transparent';
            });
        });

        document.addEventListener('click', (e) => {
            if (!periodBtn.contains(e.target) && !periodPanel.contains(e.target)) {
                if (periodPanel.style.visibility !== 'hidden') {
                    periodPanel.style.opacity = '0';
                    periodPanel.style.transform = 'translateY(-10px)';
                    setTimeout(() => {
                        periodPanel.style.visibility = 'hidden';
                    }, 300);
                }
            }
        });
    }

    // Drag Container Logic
    taskContainer.addEventListener('dragover', e => {
        e.preventDefault();
        const afterElement = getDragAfterElement(taskContainer, e.clientY);
        const draggable = document.querySelector('.dragging');
        if (afterElement == null) taskContainer.appendChild(draggable);
        else taskContainer.insertBefore(draggable, afterElement);
    });

    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) return { offset: offset, element: child };
            else return closest;
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // SCHEDULE TIMELINE — Schedule Overview + Team Schedule
    // ─────────────────────────────────────────────────────────────────────────
    (function initScheduleTimelines() {

        // ── Inject animation keyframes once ───────────────────────────────────
        if (!document.getElementById('tl-anim-styles')) {
            const style = document.createElement('style');
            style.id = 'tl-anim-styles';
            style.textContent = `
                @keyframes tlBlockIn {
                    from { opacity: 0; transform: translateX(-14px) scaleX(0.88); }
                    to   { opacity: 1; transform: translateX(0)       scaleX(1);   }
                }
                @keyframes tlIndicatorPulse {
                    0%, 100% { opacity: 1; }
                    50%      { opacity: 0.55; }
                }
                @keyframes tlDotRipple {
                    0%   { box-shadow: 0 0 0 0   rgba(239,68,68,0.55); }
                    70%  { box-shadow: 0 0 0 8px rgba(239,68,68,0);    }
                    100% { box-shadow: 0 0 0 0   rgba(239,68,68,0);    }
                }
                @keyframes tlRowIn {
                    from { opacity: 0; transform: translateY(6px); }
                    to   { opacity: 1; transform: translateY(0);   }
                }
                .tl-legend-row {
                    display: flex; flex-wrap: wrap; gap: 0.65rem 1.25rem;
                    padding: 0.75rem 0.25rem 0.35rem;
                    animation: tlRowIn 0.4s ease both;
                }
                .tl-legend-item {
                    display: flex; align-items: center; gap: 0.4rem;
                    font-size: 0.72rem; font-weight: 600;
                    color: #475569; cursor: default;
                    transition: opacity 0.2s;
                }
                .tl-legend-item:hover { opacity: 0.75; }
                .tl-legend-dot {
                    width: 10px; height: 10px; border-radius: 50%;
                    flex-shrink: 0;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.15);
                }
            `;
            document.head.appendChild(style);
        }

        // ── Team member color palette (legend colors) ─────────────────────────
        const TEAM_COLORS = {
            'Alex Johnson':   { bg: '#ede9fe', text: '#6d28d9', dot: '#7c3aed' },
            'Sarah Williams': { bg: '#dbeafe', text: '#1d4ed8', dot: '#3b82f6' },
            'Mike Davis':     { bg: '#cffafe', text: '#0891b2', dot: '#06b6d4' },
            'Anna Tailor':    { bg: '#fce7f3', text: '#db2777', dot: '#ec4899' },
            'Manager John':   { bg: '#e0e7ff', text: '#4338ca', dot: '#6366f1' },
            'All Team':       { bg: '#1e293b', text: '#ffffff', dot: '#64748b' },
        };

        // ── Schedule Overview events — person-assigned ────────────────────────
        const scheduleEvents = [
            { time: '07:00', duration: 75,  title: 'Finalize Presentation Slides', person: 'Alex Johnson',   row: 0 },
            { time: '07:20', duration: 55,  title: 'Respond to Client Emails',     person: 'Sarah Williams', row: 1 },
            { time: '09:00', duration: 80,  title: 'Update Social Media Profiles', person: 'Mike Davis',     row: 2 },
            { time: '11:00', duration: 65,  title: 'Conduct Team Meeting',          person: 'Manager John',   row: 0 },
            { time: '12:10', duration: 60,  title: 'Complete Daily Report',         person: 'Anna Tailor',    row: 1 },
            { time: '13:30', duration: 45,  title: 'Lunch Break',                   person: 'All Team',       row: 2 },
        ];

        // ── Team Schedule events — person-assigned ───────────────────────────
        const teamEvents = [
            { time: '08:00', duration: 90,  title: 'Sprint Planning',      person: 'Sarah Williams', row: 0 },
            { time: '09:30', duration: 60,  title: 'Code Review',          person: 'Alex Johnson',   row: 1 },
            { time: '10:00', duration: 50,  title: 'Design Sync',          person: 'Mike Davis',     row: 2 },
            { time: '11:00', duration: 35,  title: 'Stand-up Meeting',     person: 'Anna Tailor',    row: 0 },
            { time: '12:00', duration: 120, title: 'Client Presentation',  person: 'Manager John',   row: 1 },
            { time: '14:00', duration: 60,  title: 'QA Testing',           person: 'Sarah Williams', row: 2 },
            { time: '15:30', duration: 90,  title: 'Backend Integration',  person: 'Alex Johnson',   row: 0 },
        ];

        // ── Layout constants ──────────────────────────────────────────────────
        const START_HOUR  = 0;
        const END_HOUR    = 24;
        const COL_W       = 110;
        const HEADER_H    = 38;
        const ROW_H       = 54;
        const NUM_ROWS    = 3;
        const EVENTS_H    = ROW_H * NUM_ROWS;
        const TOTAL_H     = HEADER_H + EVENTS_H;
        const TOTAL_HOURS = END_HOUR - START_HOUR;
        const TOTAL_W     = TOTAL_HOURS * COL_W;

        // ── Helpers ───────────────────────────────────────────────────────────
        function toMin(str) {
            const m = /([0-9]{1,2}):([0-9]{2})\s*(AM|PM)?/i.exec(str);
            if (!m) return 0;
            let h = +m[1], min = +m[2];
            const p = (m[3] || '').toUpperCase();
            if (p === 'PM' && h !== 12) h += 12;
            if (p === 'AM' && h === 12) h = 0;
            return h * 60 + min;
        }
        function fmtHour(h) {
            if (h === 24) return '00:00';
            return `${String(h).padStart(2,'0')}:00`;
        }
        function fmtMin(totalMin) {
            const h = Math.floor(totalMin / 60);
            const m = totalMin % 60;
            const h24 = h >= 24 ? h - 24 : h;
            return `${String(h24).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
        }

        // ── Core builder ──────────────────────────────────────────────────────
        function buildTimeline(cfg) {
            const { headersEl, gridEl, eventsEl, indicatorEl, events, scrollWrapper, btnLeft, btnRight, legendTarget } = cfg;
            if (!headersEl || !eventsEl) return;

            const startMin = START_HOUR * 60;
            const totalMin = TOTAL_HOURS * 60;
            const now      = new Date();
            const nowMin   = now.getHours() * 60 + now.getMinutes();
            const nowPct   = ((nowMin - startMin) / totalMin) * 100;

            // Container sizing
            const container = headersEl.parentElement;
            if (container) {
                Object.assign(container.style, {
                    height: TOTAL_H + 'px', position: 'relative',
                    minWidth: TOTAL_W + 'px', background: '#ffffff',
                });
            }

            // ── 1. Time-label header ──────────────────────────────────────────
            headersEl.innerHTML = '';
            Object.assign(headersEl.style, {
                position: 'absolute', top: '0', left: '0',
                width: TOTAL_W + 'px', height: HEADER_H + 'px',
                background: '#ffffff', borderBottom: '1px solid #f1f5f9', zIndex: '10',
            });
            for (let h = START_HOUR; h <= END_HOUR; h++) {
                const isCurrent = (h === now.getHours());
                const lbl = document.createElement('span');
                lbl.textContent = fmtHour(h);
                Object.assign(lbl.style, {
                    position: 'absolute',
                    left: ((h - START_HOUR) * COL_W) + 'px',
                    top: '50%', transform: 'translate(-50%, -50%)',
                    fontSize: '0.68rem', fontWeight: isCurrent ? '700' : '500',
                    color: isCurrent ? '#ef4444' : '#94a3b8',
                    whiteSpace: 'nowrap', fontFamily: "'Outfit', sans-serif",
                    letterSpacing: '0.01em',
                    transition: 'color 0.3s',
                });
                headersEl.appendChild(lbl);
            }

            // ── 2. Grid (zebra bands + vertical lines) ────────────────────────
            if (gridEl) {
                gridEl.innerHTML = '';
                Object.assign(gridEl.style, {
                    position: 'absolute', top: HEADER_H + 'px', left: '0',
                    width: TOTAL_W + 'px', height: EVENTS_H + 'px',
                    zIndex: '1', pointerEvents: 'none',
                });
                for (let r = 0; r < NUM_ROWS; r++) {
                    const band = document.createElement('div');
                    Object.assign(band.style, {
                        position: 'absolute', top: (r * ROW_H) + 'px',
                        left: '0', right: '0', height: ROW_H + 'px',
                        background: r % 2 === 0 ? '#ffffff' : '#fafbfc',
                        borderBottom: '1px solid #f1f5f9',
                    });
                    gridEl.appendChild(band);
                }
                for (let h = START_HOUR; h <= END_HOUR; h++) {
                    const line = document.createElement('div');
                    Object.assign(line.style, {
                        position: 'absolute', left: ((h - START_HOUR) * COL_W) + 'px',
                        top: '0', bottom: '0', width: '1px', background: '#f0f4f8',
                    });
                    gridEl.appendChild(line);
                }
            }

            // ── 3. Event blocks with member colors + animations ───────────────
            eventsEl.innerHTML = '';
            Object.assign(eventsEl.style, {
                position: 'absolute', top: HEADER_H + 'px', left: '0',
                width: TOTAL_W + 'px', height: EVENTS_H + 'px', zIndex: '3',
            });

            let blockIdx = 0;
            events.forEach(ev => {
                const evMin  = toMin(ev.time);
                const dur    = ev.duration || 60;
                if (evMin + dur < startMin || evMin > startMin + totalMin) return;

                // Resolve member color
                const palette = TEAM_COLORS[ev.person] || { bg: '#f1f5f9', text: '#334155', dot: '#64748b' };
                const isDark  = palette.text === '#ffffff';

                const leftPx  = ((evMin - startMin) / totalMin) * TOTAL_W;
                const topPx   = (ev.row || 0) * ROW_H + 5;
                const displayTime = fmtMin(evMin);
                const delay   = (blockIdx * 60) + 'ms';
                blockIdx++;

                const block = document.createElement('div');
                Object.assign(block.style, {
                    position: 'absolute',
                    left: (leftPx + 3) + 'px',
                    width: 'max-content',
                    top: topPx + 'px',
                    height: (ROW_H - 12) + 'px',
                    background: palette.bg,
                    color: palette.text,
                    borderRadius: '8px',
                    borderLeft: `3px solid ${palette.dot}`,
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '0 10px', overflow: 'hidden', cursor: 'pointer',
                    transition: 'box-shadow 0.18s ease, transform 0.18s ease',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                    whiteSpace: 'nowrap',
                    fontFamily: "'Outfit', sans-serif",
                    zIndex: '2',
                    // entrance animation
                    animation: `tlBlockIn 0.38s cubic-bezier(0.22,1,0.36,1) ${delay} both`,
                    opacity: '0', // overridden by animation fill
                });

                // Time badge
                const badge = document.createElement('span');
                badge.textContent = displayTime;
                Object.assign(badge.style, {
                    flexShrink: '0', fontSize: '0.67rem', fontWeight: '700',
                    letterSpacing: '0.01em',
                    background: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.09)',
                    padding: '2px 7px', borderRadius: '20px',
                    color: palette.text, lineHeight: '1.5',
                });

                // Title
                const title = document.createElement('span');
                title.textContent = ev.title;
                Object.assign(title.style, {
                    fontSize: '0.72rem', fontWeight: '600',
                    lineHeight: '1.3', paddingRight: '4px'
                });

                block.appendChild(badge);
                block.appendChild(title);

                // Hover lift
                block.addEventListener('mouseenter', () => {
                    block.style.transform = 'translateY(-3px)';
                    block.style.boxShadow = `0 6px 20px ${palette.dot}40`;
                    block.style.zIndex = '10';
                });
                block.addEventListener('mouseleave', () => {
                    block.style.transform = '';
                    block.style.boxShadow = '0 1px 4px rgba(0,0,0,0.07)';
                    block.style.zIndex = '2';
                });

                eventsEl.appendChild(block);
            });

            // ── 4. Current-time indicator with animations ─────────────────────
            if (indicatorEl) {
                indicatorEl.innerHTML = '';
                if (nowPct >= 0 && nowPct <= 100) {
                    Object.assign(indicatorEl.style, {
                        position: 'absolute', left: `calc(${nowPct}%)`,
                        top: '0', height: TOTAL_H + 'px', width: '2px',
                        background: '#ef4444', zIndex: '20', pointerEvents: 'none',
                        transform: 'translateX(-50%)',
                        animation: 'tlIndicatorPulse 2.5s ease-in-out infinite',
                    });
                    // Ripple dot at header/timeline boundary
                    const dot = document.createElement('div');
                    Object.assign(dot.style, {
                        position: 'absolute', top: (HEADER_H - 5) + 'px',
                        left: '50%', transform: 'translateX(-50%)',
                        width: '10px', height: '10px', borderRadius: '50%',
                        background: '#ef4444',
                        animation: 'tlDotRipple 1.6s ease-out infinite',
                    });
                    indicatorEl.appendChild(dot);
                } else {
                    indicatorEl.style.display = 'none';
                }
            }

            // ── 5. Legend row ─────────────────────────────────────────────────
            if (legendTarget) {
                // Remove existing legend if any
                const old = legendTarget.querySelector('.tl-legend-row');
                if (old) old.remove();

                // Always show all standard team colors to maintain a consistent legend
                const membersToShow = new Map(Object.entries(TEAM_COLORS));

                const legendRow = document.createElement('div');
                legendRow.className = 'tl-legend-row';
                legendRow.style.display = 'flex';
                legendRow.style.gap = '1.5rem';
                legendRow.style.alignItems = 'center';
                legendRow.style.justifyContent = 'center';
                legendRow.style.flexWrap = 'wrap';
                membersToShow.forEach((palette, name) => {
                    if (name === 'All Team') return;
                    
                    const item = document.createElement('div');
                    item.className = 'tl-legend-item';
                    item.innerHTML = `
                        <div class="tl-legend-dot" style="background:${palette.dot};"></div>
                        <span>${name}</span>
                    `;
                    legendRow.appendChild(item);
                });
                legendTarget.appendChild(legendRow);
            }

            // ── Scroll buttons ────────────────────────────────────────────────
            if (btnLeft && btnRight && scrollWrapper) {
                btnLeft.onclick  = () => scrollWrapper.scrollBy({ left: -COL_W * 2, behavior: 'smooth' });
                btnRight.onclick = () => scrollWrapper.scrollBy({ left:  COL_W * 2, behavior: 'smooth' });
            }

            // ── Smooth Drag-to-Scroll & Mouse Wheel ───────────────────────────
            if (scrollWrapper) {
                let isDown = false;
                let startX;
                let scrollLeft;

                scrollWrapper.style.cursor = 'grab';

                scrollWrapper.addEventListener('mousedown', (e) => {
                    isDown = true;
                    scrollWrapper.style.cursor = 'grabbing';
                    startX = e.pageX - scrollWrapper.offsetLeft;
                    scrollLeft = scrollWrapper.scrollLeft;
                });
                scrollWrapper.addEventListener('mouseleave', () => {
                    isDown = false;
                    scrollWrapper.style.cursor = 'grab';
                });
                scrollWrapper.addEventListener('mouseup', () => {
                    isDown = false;
                    scrollWrapper.style.cursor = 'grab';
                });
                scrollWrapper.addEventListener('mousemove', (e) => {
                    if (!isDown) return;
                    e.preventDefault();
                    const x = e.pageX - scrollWrapper.offsetLeft;
                    const walk = (x - startX) * 1.5; // SCROLL SPEED
                    scrollWrapper.scrollLeft = scrollLeft - walk;
                });

                // Map vertical mouse wheel to horizontal scrolling natively
                scrollWrapper.addEventListener('wheel', (e) => {
                    if (e.deltaY !== 0 && Math.abs(e.deltaX) < 5) {
                        e.preventDefault();
                        scrollWrapper.scrollBy({ left: e.deltaY * 1.5, behavior: 'smooth' });
                    }
                }, { passive: false });
            }

            // Auto-centre on current time
            if (scrollWrapper && nowPct >= 0 && nowPct <= 100) {
                setTimeout(() => {
                    const centre = (nowPct / 100) * TOTAL_W - scrollWrapper.clientWidth / 2;
                    scrollWrapper.scrollLeft = Math.max(0, centre);
                }, 140);
            }
        }

        // ── Build Schedule Overview ───────────────────────────────────────────
        buildTimeline({
            headersEl:    document.getElementById('timelineHeaders'),
            gridEl:       document.getElementById('timelineGrid'),
            eventsEl:     document.getElementById('timelineEvents'),
            indicatorEl:  document.getElementById('currentTimeIndicator'),
            scrollWrapper:document.getElementById('scheduleScrollWrapper'),
            btnLeft:      document.getElementById('scrollScheduleLeft'),
            btnRight:     document.getElementById('scrollScheduleRight'),
            legendTarget: null, // Legend unified at Team Schedule section
            events:       scheduleEvents,
        });

        // ── Build Team Schedule ───────────────────────────────────────────────
        buildTimeline({
            headersEl:    document.getElementById('teamTimelineHeaders'),
            gridEl:       document.getElementById('teamTimelineGrid'),
            eventsEl:     document.getElementById('teamTimelineEvents'),
            indicatorEl:  document.getElementById('teamCurrentTimeIndicator'),
            scrollWrapper:document.getElementById('teamScheduleScrollWrapper'),
            btnLeft:      document.getElementById('teamScrollScheduleLeft'),
            btnRight:     document.getElementById('teamScrollScheduleRight'),
            legendTarget: document.getElementById('teamScheduleLegendContainer'),
            events:       teamEvents,
        });

    })();








    // Calendar Variables
    const currentMonthDisplay = document.getElementById('currentMonthDisplay');
    const calendarGrid = document.getElementById('calendarGrid');
    const prevMonthBtn = document.getElementById('prevMonthBtn');
    const nextMonthBtn = document.getElementById('nextMonthBtn');

    let currentDate = new Date();
    
    // Fixed 2026 Holidays Data
    const holidays2026 = [
        { month: 0, day: 1, name: "New Year" },
        { month: 0, day: 26, name: "Republic Day" },
        { month: 1, day: 15, name: "Maha Shivaratri" },
        { month: 2, day: 4, name: "Holi" },
        { month: 2, day: 26, name: "Ram Navmi" },
        { month: 7, day: 15, name: "Independence Day" },
        { month: 9, day: 2, name: "Gandhi Jayanti" },
        { month: 10, day: 8, name: "Diwali" },
        { month: 10, day: 9, name: "Govardhan Puja" },
        { month: 10, day: 11, name: "Bhai Dooj" }
    ];

    function renderCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        if(currentMonthDisplay) {
             currentMonthDisplay.textContent = new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' });
        }
        
        if(calendarGrid) {
            calendarGrid.innerHTML = '';
            
            const firstDay = new Date(year, month, 1).getDay(); 
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            
            // Empty cells
            for (let i = 0; i < firstDay; i++) {
                const emptyCell = document.createElement('div');
                emptyCell.className = 'calendar-day empty';
                calendarGrid.appendChild(emptyCell);
            }
            
            const today = new Date();
            let saturdayCount = 0;

            for (let i = 1; i <= daysInMonth; i++) {
                const dayCell = document.createElement('div');
                dayCell.className = 'calendar-day';
                dayCell.textContent = i;
                
                // Check Today
                if (i === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
                    dayCell.classList.add('today');
                }
                
                // Helper Date Object for this cell
                const cellDate = new Date(year, month, i);

                // 1. Holiday Logic
                const holiday = holidays2026.find(h => h.month === month && h.day === i);
                if (holiday) {
                    dayCell.classList.add('has-holiday');
                    dayCell.setAttribute('title', holiday.name);
                    
                    // Add Holiday Indicator dot
                    const dot = document.createElement('div');
                    dot.className = 'holiday-dot';
                    dayCell.appendChild(dot);
                }

                // 2. 4th Saturday Logic (Monthly Meeting)
                let isMeetingDay = false;
                if (cellDate.getDay() === 6) { // 6 is Saturday
                    saturdayCount++;
                    if (saturdayCount === 4) {
                        isMeetingDay = true;
                        dayCell.classList.add('has-meeting');
                        const existingTitle = dayCell.getAttribute('title') || "";
                        dayCell.setAttribute('title', existingTitle ? existingTitle + " | Monthly Office Meeting" : "Monthly Office Meeting");
                    }
                }

                // 3. Task Logic
                let hasTask = false;
                Object.keys(tasksData).forEach(type => {
                    tasksData[type].forEach(task => {
                        if (task.rawDate) {
                            const taskDate = new Date(task.rawDate);
                            if (taskDate.getDate() === i && taskDate.getMonth() === month && taskDate.getFullYear() === year) {
                                hasTask = true;
                            }
                        } else {
                            const timeLower = task.time.toLowerCase();
                            const monthNameShort = cellDate.toLocaleDateString('en-US', { month: 'short' }).toLowerCase();
                            if (timeLower.includes(`${monthNameShort} ${i}`)) {
                                hasTask = true;
                            } else {
                                const td = new Date();
                                if (td.getDate() === i && td.getMonth() === month && td.getFullYear() === year) {
                                   if (type === 'daily' || timeLower.includes('today')) hasTask = true;
                                }
                            }
                        }
                    });
                });

                if (hasTask) {
                    dayCell.classList.add('has-task');
                }
                
                dayCell.addEventListener('click', () => {
                    document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
                    dayCell.classList.add('selected');
                    openCalendarDayModal(cellDate, holiday ? holiday.name : null, isMeetingDay);
                });
                
                calendarGrid.appendChild(dayCell);
            }
        }
    }

    if(prevMonthBtn && nextMonthBtn) {
        prevMonthBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar();
        });

        nextMonthBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar();
        });
    }

    // Initial Render
    renderCalendar();
    renderTasks(currentFilter);

    // Calendar Day Modal Logic
    function openCalendarDayModal(cellDate, holidayText, hasMeeting) {
        const modal = document.getElementById('calendarDayModal');
        if (!modal) return;
        
        const title = document.getElementById('calModalTitle');
        const holidayDiv = document.getElementById('calModalHoliday');
        const holidayTextEl = document.getElementById('calModalHolidayText');
        const meetingDiv = document.getElementById('calModalMeeting');
        const tasksContainer = document.getElementById('calModalTasks');
        
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        title.textContent = cellDate.toLocaleDateString('en-US', options);
        
        if (holidayText) {
            holidayDiv.style.display = 'block';
            holidayTextEl.textContent = holidayText;
        } else {
            holidayDiv.style.display = 'none';
        }
        
        meetingDiv.style.display = hasMeeting ? 'block' : 'none';
        
        tasksContainer.innerHTML = '';
        let dayTasks = [];
        
        Object.keys(tasksData).forEach(type => {
            tasksData[type].forEach(task => {
                let matches = false;
                if (task.rawDate) {
                    const taskDate = new Date(task.rawDate);
                    if (taskDate.getDate() === cellDate.getDate() && taskDate.getMonth() === cellDate.getMonth() && taskDate.getFullYear() === cellDate.getFullYear()) {
                        matches = true;
                    }
                } else {
                    const timeLower = task.time.toLowerCase();
                    const monthNameShort = cellDate.toLocaleDateString('en-US', { month: 'short' }).toLowerCase();
                    const dayNum = cellDate.getDate();
                    
                    if (timeLower.includes(`${monthNameShort} ${dayNum}`)) {
                        matches = true;
                    } else {
                        const today = new Date();
                        if (today.getDate() === cellDate.getDate() && today.getMonth() === cellDate.getMonth()) {
                           if (type === 'daily' || timeLower.includes('today')) matches = true;
                        }
                    }
                }
                if (matches) {
                    if (!dayTasks.find(t => t.id === task.id)) {
                        dayTasks.push(task);
                    }
                }
            });
        });
        
        if (dayTasks.length === 0) {
            tasksContainer.innerHTML = '<div style="padding: 15px; text-align: center; color: #6b7280; font-style: italic;">No tasks scheduled for this day.</div>';
        } else {
            dayTasks.forEach((task, index) => {
                const el = document.createElement('div');
                const badgeClass = task.badge.toLowerCase() === 'high' ? 'high' : task.badge.toLowerCase() === 'med' ? 'medium' : 'low';
                const doneClass = task.checked ? "text-decoration: line-through; color: #94a3b8;" : "color: #0f172a;";
                const doneDescClass = task.checked ? "text-decoration: line-through; opacity: 0.7;" : "";
                const opacityClass = task.checked ? "opacity: 0.7;" : "opacity: 1;";
                
                let badgeStyle = '';
                let borderLeftColor = '';
                if (badgeClass === 'high') {
                    badgeStyle = 'background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2);';
                    borderLeftColor = '#ef4444';
                } else if (badgeClass === 'medium') {
                    badgeStyle = 'background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.2);';
                    borderLeftColor = '#f59e0b';
                } else {
                    badgeStyle = 'background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2);';
                    borderLeftColor = '#10b981';
                }
                
                if (task.checked) borderLeftColor = '#cbd5e1'; // Grey for completed

                // Simple entrance animation
                const animationDelay = (index * 0.05) + 's';
                
                el.className = 'task-item';
                el.style.cssText = `
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-left: 4px solid ${borderLeftColor};
                    padding: 1rem;
                    border-radius: 12px;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                    transition: transform 0.2s, box-shadow 0.2s;
                    animation: tlBlockIn 0.3s ease-out ${animationDelay} both;
                    ${opacityClass}
                `;
                
                // Add hover effect via event listeners since inline hover is not possible
                el.addEventListener('mouseenter', () => {
                    if(!task.checked) {
                        el.style.transform = 'translateY(-2px)';
                        el.style.boxShadow = '0 6px 12px rgba(0,0,0,0.05)';
                    }
                });
                el.addEventListener('mouseleave', () => {
                    el.style.transform = '';
                    el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.02)';
                });
                
                el.innerHTML = `
                    <div style="flex: 1; padding-right: 1rem;">
                        <h4 style="margin: 0 0 0.35rem 0; font-size: 0.95rem; font-weight: 600; line-height: 1.3; ${doneClass}">${task.title}</h4>
                        <p style="margin: 0; font-size: 0.8rem; color: #64748b; line-height: 1.4; display:flex; align-items:center; gap: 0.4rem; ${doneDescClass}"><i class="fa-regular fa-clock" style="font-size: 0.75rem;"></i> ${task.time || 'All Day'}</p>
                    </div>
                    <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem; flex-shrink: 0;">
                        <span style="font-size: 0.7rem; font-weight: 700; padding: 4px 10px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.05em; ${badgeStyle}">${task.badge}</span>
                        ${task.checked ? '<div style="background: #e2e8f0; color: #64748b; font-size: 0.7rem; padding: 2px 6px; border-radius: 4px; font-weight: 700;"><i class="fa-solid fa-check"></i> DONE</div>' : ''}
                    </div>
                `;
                tasksContainer.appendChild(el);
            });
        }
        
        modal.classList.add('visible', 'open');
        document.body.style.overflow = 'hidden';
    }

    const closeCalDayModal = document.getElementById('closeCalDayModal');
    if (closeCalDayModal) {
        closeCalDayModal.addEventListener('click', () => {
            const modal = document.getElementById('calendarDayModal');
            if(modal) {
                modal.classList.remove('visible', 'open');
                document.body.style.overflow = '';
            }
        });
    }

    // Close on outsiade click
    const calDayModalOverlay = document.getElementById('calendarDayModal');
    if (calDayModalOverlay) {
        calDayModalOverlay.addEventListener('click', (e) => {
            if (e.target === calDayModalOverlay) {
                calDayModalOverlay.classList.remove('visible', 'open');
                document.body.style.overflow = '';
            }
        });
    }

    // --- Add Task Logic ---
    const addTaskInput = document.getElementById('newTaskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const addTaskDate = document.getElementById('newTaskDate');
    const addTaskTime = document.getElementById('newTaskTime');

    // WhatsApp style growing textarea
    if (addTaskInput) {
        addTaskInput.addEventListener('input', function() {
            this.style.height = '48px'; // Base min-height
            const scrollHeight = this.scrollHeight;
            
            // 3 lines (24px line-height * 3 = 72px) + 24px padding = 96px limit
            if (scrollHeight <= 96) {
                this.style.height = scrollHeight + 'px';
                this.style.overflowY = 'hidden';
            } else {
                this.style.height = '96px';
                this.style.overflowY = 'auto';
            }
        });
    }


    function addNewTask() {
        const text = addTaskInput.value.trim();
        if (!text) return;
        
        const dateVal = addTaskDate.value;
        const timeVal = addTaskTime ? addTaskTime.value : '';
        
        // Auto-calculate priority based on task time limit
        let priority = "Low";
        if (dateVal) {
            const now = new Date();
            let deadlineDate;
            if (timeVal) {
                deadlineDate = new Date(`${dateVal}T${timeVal}`);
            } else {
                deadlineDate = new Date(`${dateVal}T23:59:59`);
            }
            const diffHours = (deadlineDate - now) / (1000 * 60 * 60);
            
            if (diffHours < 3) {
                priority = "High";
            } else if (diffHours <= 6) {
                priority = "Med";
            }
        }
        
        let formattedTime = '';
        if (timeVal) {
            let parts = timeVal.split(':').map(Number);
            let h24 = parts[0], m = parts[1];
            let period = h24 >= 12 ? 'PM' : 'AM';
            let h12 = h24 % 12 || 12;
            formattedTime = String(h12).padStart(2,'0') + ':' + String(m).padStart(2,'0') + ' ' + period;
        }
        
        let displayTime = "No Date";
        if (dateVal) {
            const dateObj = new Date(dateVal);
            const today = new Date();
            today.setHours(0,0,0,0);
            
            // Check if today
            const isToday = dateObj.getDate() === today.getDate() &&
                            dateObj.getMonth() === today.getMonth() &&
                            dateObj.getFullYear() === today.getFullYear();
                            
            if (isToday) {
                displayTime = "Today";
            } else {
                displayTime = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }
        } else {
            displayTime = "No Deadline";
        }

        // Use the global currentFilter variable updated by dropdown
        // Make sure the array exists
        if (!tasksData[currentFilter]) tasksData[currentFilter] = [];

        let selectedAssignees = [];
        const checkedBoxes = document.querySelectorAll('.employee-cb:checked');
        if (checkedBoxes.length > 0) {
            checkedBoxes.forEach(cb => selectedAssignees.push(cb.value));
        } else {
            const assigneesPool = ["Alex", "Sarah", "David", "Mike", "Anna", "You", "John", "Lisa"];
            // Pick random number of assignees (1 to 5)
            const numAssignees = Math.floor(Math.random() * 5) + 1;
            
            // Shuffle pool and take first N
            const shuffled = assigneesPool.sort(() => 0.5 - Math.random());
            selectedAssignees = shuffled.slice(0, numAssignees);
        }

        const projectVal = document.getElementById('projectSelectText') ? document.getElementById('projectSelectText').textContent.trim() : '';
        const projectInfo = projectVal && projectVal !== 'Select...' ? projectVal : 'General Task';

        const newTask = {
            id: Date.now(),
            title: projectInfo,
            desc: text, 
            badge: priority, 
            time: displayTime, 
            rawDate: dateVal,
            checked: false,
            assignees: selectedAssignees
        };

        tasksData[currentFilter].unshift(newTask); // Add to top
        renderTasks(currentFilter);
        
        // Reset Inputs
        addTaskInput.value = '';
        addTaskInput.style.height = '48px';
        if(addTaskDate) addTaskDate.value = '';
        if(addTaskTime) addTaskTime.value = '';
        document.querySelectorAll('.employee-cb').forEach(cb => cb.checked = false);
        const multiSelectText = document.getElementById('multiSelectText');
        if(multiSelectText) multiSelectText.textContent = 'Select Employee';
        

        
        // Simple animation for the new item
        const firstTask = taskContainer.querySelector('.task-item');
        if(firstTask) {
            firstTask.style.animation = 'fadeIn 0.4s ease-out';
        }

        // ── Also prepend a card to the "Recently Assigned" list ──
        const assignedList  = document.getElementById('assignedTasksList');
        const assignedCount = document.getElementById('assignedTasksCount');
        if (assignedList) {
            const priorityLower = priority.toLowerCase();
            const badgeClass = priorityLower === 'high' ? 'high' : priorityLower === 'med' || priorityLower === 'medium' ? 'medium' : 'low';
            const badgeLabel = priorityLower === 'high' ? 'High' : priorityLower === 'med' || priorityLower === 'medium' ? 'Medium' : 'Low';
            const assigneeNames = selectedAssignees.length > 0 ? selectedAssignees.join(', ') : 'Unassigned';
            const dispDate = dateVal ? new Date(dateVal).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No Deadline';

            const card = document.createElement('div');
            card.className = 'assigned-task-item';
            card.dataset.taskId       = newTask.id;
            card.dataset.taskName     = projectInfo;
            card.dataset.taskPriority = badgeLabel;
            card.dataset.taskDescription = text;
            card.dataset.taskDate     = dateVal || '';
            card.dataset.taskTime     = formattedTime || '';
            card.dataset.taskStatus   = 'Pending';
            card.innerHTML = `
                <div class="atl-left">
                    <div class="atl-task-name" title="${projectInfo}">${projectInfo}</div>
                    <div class="atl-task-desc" style="font-size: 0.85rem; color: #64748b; margin-top: 5px; margin-bottom: 5px; white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis;" title="${text}">${text}</div>
                    <div class="atl-meta" style="margin-top: 8px;">
                        <span class="atl-assignee"><i class="fa-solid fa-users"></i> ${assigneeNames}</span>
                        <span class="atl-date"><i class="fa-regular fa-calendar"></i> ${dispDate}</span>
                        ${formattedTime ? `<span class="atl-date"><i class="fa-regular fa-clock"></i> ${formattedTime}</span>` : ''}
                    </div>
                </div>
                <div class="atl-right">
                    <button class="atl-edit-btn assigned-edit-btn unique-edit-assigned-btn" title="Edit Task"><i class="fa-solid fa-pen-to-square"></i> Edit</button>
                </div>
            `;
            assignedList.insertBefore(card, assignedList.firstChild);

            // Update count badge
            if (assignedCount) {
                const count = assignedList.querySelectorAll('.assigned-task-item').length;
                assignedCount.textContent = count + (count === 1 ? ' task' : ' tasks');
            }
        }
    }

    // --- Custom Multi-Select Dropdown Logic ---
    const multiSelectTrigger = document.getElementById('multiSelectTrigger');
    const multiSelectMenu = document.getElementById('multiSelectMenu');
    const multiSelectInputTarget = document.getElementById('multiSelectInput');
    const multiSelectIconBtn = document.getElementById('multiSelectIconBtn');
    const employeeCheckboxes = document.querySelectorAll('.employee-cb');
    let multiSelectOpen = false;

    // Format selected options explicitly in the input field when closed
    function updateMultiSelectText() {
        if (!multiSelectInputTarget) return;
        const checkedLabels = [];
        document.querySelectorAll('.employee-cb:checked').forEach(cb => {
            checkedLabels.push(cb.value);
        });

        // Hide string updates from the input string if actively searching/menu open
        if (!multiSelectOpen) {
            if (checkedLabels.length === 0) {
                multiSelectInputTarget.value = '';
            } else if (checkedLabels.length === 1) {
                multiSelectInputTarget.value = checkedLabels[0];
            } else if (checkedLabels.length === 2) {
                multiSelectInputTarget.value = `${checkedLabels[0]}, ${checkedLabels[1]}`;
            } else {
                multiSelectInputTarget.value = `${checkedLabels[0]}, ${checkedLabels[1]}, +${checkedLabels.length - 2}`;
            }
        }
    }

    if (multiSelectTrigger && multiSelectMenu) {
        
        function openMultiSelect() {
            multiSelectOpen = true;
            multiSelectMenu.style.visibility = 'visible';
            multiSelectMenu.style.pointerEvents = 'auto';
            multiSelectMenu.style.opacity = '1';
            multiSelectMenu.style.transform = 'scale(1) translateY(0)';
            if (multiSelectIconBtn) multiSelectIconBtn.style.transform = 'rotate(180deg)';
            
            // Re-show all options upon opening to fix scrolling/selecting
            const options = multiSelectMenu.querySelectorAll('.multi-select-option');
            options.forEach(opt => opt.style.display = 'flex');
        }
        
        function closeMultiSelect() {
            multiSelectOpen = false;
            multiSelectMenu.style.opacity = '0';
            multiSelectMenu.style.transform = 'scale(0.85) translateY(-10px)';
            multiSelectMenu.style.pointerEvents = 'none';
            setTimeout(() => {
                if(!multiSelectOpen) multiSelectMenu.style.visibility = 'hidden';
            }, 300);
            if (multiSelectIconBtn) multiSelectIconBtn.style.transform = 'rotate(0deg)';
            updateMultiSelectText();
        }

        multiSelectTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target === multiSelectInputTarget && multiSelectOpen) {
                // Ignore clicks on input while menu is open so it doesn't close mid-typing
                return;
            }
            if (!multiSelectOpen) {
                // Clear the box so user can easily search or see options without old text breaking the filter
                if(multiSelectInputTarget) {
                    multiSelectInputTarget.value = '';
                }
                openMultiSelect();
                if(multiSelectInputTarget) {
                    multiSelectInputTarget.focus();
                }
            } else {
                closeMultiSelect();
            }
        });

        document.addEventListener('click', (e) => {
            if (multiSelectOpen && !multiSelectTrigger.contains(e.target) && !multiSelectMenu.contains(e.target)) {
                closeMultiSelect();
            }
        });

        const selectAllEmployeesCb = document.getElementById('selectAllEmployeesCb');
        if (selectAllEmployeesCb) {
            selectAllEmployeesCb.addEventListener('change', (e) => {
                const isChecked = e.target.checked;
                employeeCheckboxes.forEach(cb => {
                    cb.checked = isChecked;
                });
                updateMultiSelectText();
            });
        }

        employeeCheckboxes.forEach(cb => {
            cb.addEventListener('change', () => {
                if (selectAllEmployeesCb) {
                    const allChecked = Array.from(employeeCheckboxes).every(c => c.checked);
                    selectAllEmployeesCb.checked = allChecked;
                }
                updateMultiSelectText();
            });
        });

        if (multiSelectInputTarget) {
            multiSelectInputTarget.addEventListener('input', (e) => {
                let val = e.target.value;
                if (!multiSelectOpen && val.includes('@')) {
                    openMultiSelect();
                }

                let searchTerm = '';
                const lastAtIndex = val.lastIndexOf('@');
                // Detect @mention trigger specifically
                if (lastAtIndex !== -1) {
                    searchTerm = val.substring(lastAtIndex + 1).toLowerCase();
                    
                    // Special Whatsapp style @all behavior
                    if (searchTerm === 'all') {
                        if (selectAllEmployeesCb) selectAllEmployeesCb.checked = true;
                        employeeCheckboxes.forEach(cb => cb.checked = true);
                        updateMultiSelectText();
                        closeMultiSelect();
                        return; // Stop filtering
                    }
                } else {
                    // Do not filter if there is no @ actively being typed
                    searchTerm = '';
                }

                const options = multiSelectMenu.querySelectorAll('.multi-select-option');
                options.forEach(option => {
                    const textContent = option.textContent.toLowerCase().trim();
                    const cleanText = textContent.replace('@', ''); // for the @all option
                    
                    if (searchTerm === '') {
                        option.style.display = 'flex';
                    } else if (cleanText.split(' ').some(word => word.startsWith(searchTerm)) || cleanText.includes(searchTerm)) {
                        option.style.display = 'flex';
                    } else {
                        option.style.display = 'none';
                    }
                });
            });
        }
    }

    // --- Custom Single-Select Dropdown Logic for Project ---
    const projectSelectTrigger = document.getElementById('projectSelectTrigger');
    const projectSelectMenu = document.getElementById('projectSelectMenu');
    const projectSelectText = document.getElementById('projectSelectText');
    const projectOptions = document.querySelectorAll('.project-option');
    let projectDropdownOpen = false;

    if (projectSelectTrigger && projectSelectMenu) {
        projectSelectTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            projectDropdownOpen = !projectDropdownOpen;
            if (projectDropdownOpen) {
                projectSelectMenu.style.display = 'block';
                // Trigger reflow
                void projectSelectMenu.offsetWidth;
                projectSelectMenu.style.opacity = '1';
                projectSelectMenu.style.transform = 'scaleY(1)';
            } else {
                projectSelectMenu.style.opacity = '0';
                projectSelectMenu.style.transform = 'scaleY(0)';
                setTimeout(() => {
                    if(!projectDropdownOpen) projectSelectMenu.style.display = 'none';
                }, 300); // match transition
            }
            const icon = projectSelectTrigger.querySelector('.fa-chevron-down');
            if (icon) icon.style.transform = projectDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)';
        });

        document.addEventListener('click', (e) => {
            if (projectDropdownOpen && !projectSelectTrigger.contains(e.target) && !projectSelectMenu.contains(e.target)) {
                projectDropdownOpen = false;
                projectSelectMenu.style.opacity = '0';
                projectSelectMenu.style.transform = 'scaleY(0)';
                setTimeout(() => {
                    if(!projectDropdownOpen) projectSelectMenu.style.display = 'none';
                }, 300);
                const icon = projectSelectTrigger.querySelector('.fa-chevron-down');
                if (icon) icon.style.transform = 'rotate(0deg)';
            }
        });

        projectOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                projectSelectText.textContent = option.getAttribute('data-value');
                projectDropdownOpen = false;
                projectSelectMenu.style.opacity = '0';
                projectSelectMenu.style.transform = 'scaleY(0)';
                setTimeout(() => {
                    if(!projectDropdownOpen) projectSelectMenu.style.display = 'none';
                }, 300);
                const icon = projectSelectTrigger.querySelector('.fa-chevron-down');
                if (icon) icon.style.transform = 'rotate(0deg)';
            });
        });
    }

    // =====================================================
    // PREMIUM TASK LIST - Filter & Sort Dropdown Logic
    // =====================================================
    (function() {
        const filterBtn    = document.getElementById('taskFilterBtn');
        const filterPanel  = document.getElementById('filterDropdown');
        const sortBtn      = document.getElementById('taskSortBtn');
        const sortPanel    = document.getElementById('sortDropdown');

        if (!filterBtn || !filterPanel || !sortBtn || !sortPanel) return;

        // Helper: open a panel, close its sibling
        function openPanel(btn, panel, siblingBtn, siblingPanel) {
            // Close sibling first
            siblingPanel.classList.remove('tl-panel-visible');
            siblingBtn.classList.remove('tl-open');

            const isOpen = panel.classList.contains('tl-panel-visible');
            if (isOpen) {
                panel.classList.remove('tl-panel-visible');
                btn.classList.remove('tl-open');
            } else {
                panel.classList.add('tl-panel-visible');
                btn.classList.add('tl-open');
            }
        }

        filterBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openPanel(filterBtn, filterPanel, sortBtn, sortPanel);
        });

        sortBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openPanel(sortBtn, sortPanel, filterBtn, filterPanel);
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!filterBtn.contains(e.target) && !filterPanel.contains(e.target)) {
                filterPanel.classList.remove('tl-panel-visible');
                filterBtn.classList.remove('tl-open');
            }
            if (!sortBtn.contains(e.target) && !sortPanel.contains(e.target)) {
                sortPanel.classList.remove('tl-panel-visible');
                sortBtn.classList.remove('tl-open');
            }
        });

        // ── Shared Filter/Search Logic ──
        let currentStatusFilter = 'All';
        let currentSearchQuery = '';

        const searchInput = document.getElementById('taskSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                currentSearchQuery = e.target.value.toLowerCase();
                applyFilterAndSearch();
            });
        }

        function applyFilterAndSearch() {
            // Apply to all rows in both daily and manager tables
            const rows = document.querySelectorAll('.task-list-row');
            rows.forEach(row => {
                const statusStr = row.getAttribute('data-task-status') || '';
                const nameStr = row.getAttribute('data-task-name') || '';
                
                const matchesStatus = (currentStatusFilter === 'All') || (statusStr.toLowerCase() === currentStatusFilter.toLowerCase());
                const matchesSearch = nameStr.toLowerCase().includes(currentSearchQuery);

                if (matchesStatus && matchesSearch) {
                    // Restore to default display by removing inline override
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        }

        // ── Filter Options ──
        const filterOptions = filterPanel.querySelectorAll('.tl-dropdown-option');
        filterOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                // Update active state
                filterOptions.forEach(o => o.classList.remove('tl-option-active'));
                opt.classList.add('tl-option-active');

                currentStatusFilter = opt.getAttribute('data-status');
                applyFilterAndSearch();

                // Close panel with small delay for checkmark pop animation
                setTimeout(() => {
                    filterPanel.classList.remove('tl-panel-visible');
                    filterBtn.classList.remove('tl-open');
                }, 220);
            });
        });

        // ── Sort Options ──
        const sortOptions = sortPanel.querySelectorAll('.tl-dropdown-option');

        sortOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                sortOptions.forEach(o => o.classList.remove('tl-option-active'));
                opt.classList.add('tl-option-active');
                const activeSortOption = opt.getAttribute('data-sort');

                // Sort both tables individually
                ['taskListTableBody', 'managerAssignedTableBody'].forEach(tableId => {
                    const tbody = document.getElementById(tableId);
                    if (!tbody) return;

                    const rows = Array.from(tbody.querySelectorAll('.task-list-row'));
                    const priorityOrder = { 'high': 0, 'medium': 1, 'med': 1, 'low': 2 };
                    const statusOrder   = { 'in progress': 0, 'pending': 1, 'completed': 2 };

                    rows.sort((a, b) => {
                        if (activeSortOption === 'Priority') {
                            const pa = (a.getAttribute('data-task-priority') || '').toLowerCase();
                            const pb = (b.getAttribute('data-task-priority') || '').toLowerCase();
                            return (priorityOrder[pa] ?? 99) - (priorityOrder[pb] ?? 99);
                        } else if (activeSortOption === 'DueDate') {
                            const da = a.getAttribute('data-task-date') || '';
                            const db = b.getAttribute('data-task-date') || '';
                            return new Date(da) - new Date(db);
                        } else if (activeSortOption === 'Status') {
                            const sa = (a.getAttribute('data-task-status') || '').toLowerCase();
                            const sb = (b.getAttribute('data-task-status') || '').toLowerCase();
                            return (statusOrder[sa] ?? 99) - (statusOrder[sb] ?? 99);
                        }
                        return 0;
                    });

                    rows.forEach(r => tbody.appendChild(r));
                });

                setTimeout(() => {
                    sortPanel.classList.remove('tl-panel-visible');
                    sortBtn.classList.remove('tl-open');
                }, 220);
            });
        });
    })();

    if(addTaskBtn && addTaskInput) {
        addTaskBtn.addEventListener('click', addNewTask);
        // Removed: Enter key submitting task. Now Enter adds a new line.
        // Optional: Submit on Ctrl+Enter
        addTaskInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                addNewTask();
            }
        });

        // Submit Work Report Button Logic
        const submitReportBtn = document.getElementById('submitReportBtn');
        if (submitReportBtn) {
            submitReportBtn.addEventListener('click', () => {
                // Placeholder for report submission logic
                alert("Submit Report feature coming soon!");
            });
        }

        // --- Notification Drawer Logic ---
        const notifBtn = document.getElementById('notifBtn');
        const notifBadge = document.getElementById('notifBadge');
        const notifDrawer = document.getElementById('notifDrawer');
        const notifContent = document.getElementById('notifContent');
        const drawerOverlay = document.getElementById('drawerOverlay');
        const closeNotif = document.getElementById('closeNotif');
        let notifCount = 3; // Initial mock count

        if (notifBtn && notifDrawer && drawerOverlay) {
            notifBtn.addEventListener('click', () => {
                notifDrawer.classList.add('open');
                drawerOverlay.classList.add('visible');
                document.body.style.overflow = 'hidden'; // Prevent scroll
                
                // Clear badge on open
                notifCount = 0;
                if(notifBadge) {
                    notifBadge.style.display = 'none';
                    notifBadge.textContent = '0';
                }
            });

            const closeAction = () => {
                notifDrawer.classList.remove('open');
                drawerOverlay.classList.remove('visible');
                document.body.style.overflow = '';
            };

            if (closeNotif) closeNotif.addEventListener('click', closeAction);
            drawerOverlay.addEventListener('click', closeAction);
        }
        
        // HR Send Notification Logic
        const hrNotifBtn = document.getElementById('hrNotifBtn');
        const sendNotifModal = document.getElementById('sendNotifModal');
        const closeNotifModal = document.getElementById('closeNotifModal');
        const submitNewNotif = document.getElementById('submitNewNotif');

        if(hrNotifBtn && sendNotifModal) {
            hrNotifBtn.addEventListener('click', () => {
                sendNotifModal.classList.add('visible');
                sendNotifModal.classList.add('open');
            });
            
            if(closeNotifModal) {
                closeNotifModal.addEventListener('click', () => {
                   sendNotifModal.classList.remove('visible');
                   sendNotifModal.classList.remove('open');
                });
            }
            
            if(submitNewNotif) {
                submitNewNotif.addEventListener('click', () => {
                    const title = document.getElementById('notifTitle').value;
                    const type = document.getElementById('notifType').value;
                    const msg = document.getElementById('notifMessage').value;
                    
                    if(title && msg) {
                        // Create Notification Item
                        const item = document.createElement('div');
                        item.className = 'notif-item';
                        // Border color based on type
                        let borderColor = '#2563eb'; // info
                        if(type === 'warning') borderColor = '#ca8a04';
                        if(type === 'success') borderColor = '#16a34a';
                        
                        item.style.borderLeftColor = borderColor;
                        item.innerHTML = `
                            <h4>${title}</h4>
                            <p>${msg}</p>
                            <span class="notif-time">Just now</span>
                        `;
                        
                        // Add to list
                        if(notifContent) {
                            notifContent.insertBefore(item, notifContent.firstChild);
                        }
                        
                        // Update Badge
                        notifCount++;
                        if(notifBadge) {
                            notifBadge.style.display = 'flex';
                            notifBadge.textContent = notifCount;
                            notifBadge.classList.remove('pulse'); // Reset animation
                            void notifBadge.offsetWidth; // Trigger reflow
                            notifBadge.classList.add('pulse');
                        }
                        
                        // --- INTEGRATION: Update HR Corner ---
                        // Set global tracking variable (defined below)
                        if (typeof setLatestHRNotification === 'function') {
                             setLatestHRNotification({
                                 title: title,
                                 message: msg,
                                 type: type,
                                 acknowledged: false
                             });
                        }
                        
                        // Close Modal
                        sendNotifModal.classList.remove('visible');
                        sendNotifModal.classList.remove('open');
                        
                        alert("Notification Sent Successfully!");
                        
                        // Reset Inputs
                        document.getElementById('notifTitle').value = '';
                        document.getElementById('notifMessage').value = '';
                    } else {
                        alert("Please enter a title and message.");
                    }
                });
            }
        }
        
        // Add color change based on priority
        const addTaskPriority = document.getElementById('addTaskPriority');
        if (addTaskPriority) {
            const updatePriorityColor = () => {
                const val = addTaskPriority.value;
                if(val === 'High') addTaskPriority.style.color = '#dc2626'; // Red
                else if(val === 'Med') addTaskPriority.style.color = '#d97706'; // Yellow (Darker for readability)
                else addTaskPriority.style.color = '#16a34a'; // Green
            };

            addTaskPriority.addEventListener('change', updatePriorityColor);
            // Init color
            updatePriorityColor();
        }
    }

    // --- Extend Deadline Modal Logic ---
    const extModal = document.getElementById('extendModal');
    const modalTaskTitle = document.getElementById('modalTaskTitle');
    const modalDatePicker = document.getElementById('modalDatePicker');
    const modalTimeHour = document.getElementById('modalTimeHour');
    const modalTimeMinute = document.getElementById('modalTimeMinute');
    const modalTimePeriod = document.getElementById('modalTimePeriod');
    const confirmExtend = document.getElementById('confirmExtend');
    const cancelExtend = document.getElementById('cancelExtend');
    const closeExtendModal = document.getElementById('closeExtendModal');
    const quickBtns = document.querySelectorAll('.quick-btn');

    let currentTaskToExtend = null;
    let currentTaskType = null;

    function openExtendModal(task, type) {
        currentTaskToExtend = task;
        currentTaskType = type;
        modalTaskTitle.textContent = task.title;
        
        // Set default date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        modalDatePicker.value = tomorrow.toISOString().split('T')[0];
        if (modalTimeHour) modalTimeHour.value = "5"; 
        if (modalTimeMinute) modalTimeMinute.value = "00";
        if (modalTimePeriod) modalTimePeriod.value = "PM";
        
        extModal.classList.add('open');
    }

    function closeExModal() {
        extModal.classList.remove('open');
        currentTaskToExtend = null;
    }

    if (closeExtendModal) closeExtendModal.addEventListener('click', closeExModal);
    if (cancelExtend) cancelExtend.addEventListener('click', closeExModal);
    
    // Quick extend buttons (+1, +3, +7 days)
    quickBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const days = parseInt(btn.getAttribute('data-days'));
            const date = new Date(modalDatePicker.value || new Date());
            date.setDate(date.getDate() + days);
            modalDatePicker.value = date.toISOString().split('T')[0];
        });
    });

    if (confirmExtend) {
        confirmExtend.addEventListener('click', () => {
            if (currentTaskToExtend && modalDatePicker.value) {
                const dateObj = new Date(modalDatePicker.value);
                const today = new Date();
                today.setHours(0,0,0,0);
                
                let dateStr = "";
                const isToday = dateObj.getDate() === today.getDate() &&
                                dateObj.getMonth() === today.getMonth() &&
                                dateObj.getFullYear() === today.getFullYear();
                
                if (isToday) {
                    dateStr = "Today";
                } else {
                    const options = { day: '2-digit', month: 'short', year: 'numeric' };
                    dateStr = dateObj.toLocaleDateString('en-GB', options).replace(/ /g, ' ');
                }

                if (modalTimeHour && modalTimeMinute && modalTimePeriod) {
                    let h = parseInt(modalTimeHour.value) || 12;
                    let m = parseInt(modalTimeMinute.value) || 0;
                    const p = modalTimePeriod.value;

                    // Pad minute
                    const mStr = m < 10 ? '0' + m : m;
                    
                    // Simple Validation clamp
                    if(h > 12) h = 12;
                    if(h < 1) h = 1;
                    if(m > 59) m = 59;
                    if(m < 0) m = 0;

                    dateStr += `, ${h}:${mStr} ${p}`;
                }

                currentTaskToExtend.time = dateStr;
                
                renderTasks(currentTaskType);
                closeExModal();
            }
        });
    }

    // Close on outside click
    extModal.addEventListener('click', (e) => {
        if (e.target === extModal) closeExModal();
    });

    // --- Team Modal Logic ---
    const teamModal = document.getElementById('teamModal');
    const viewTeamBtn = document.getElementById('viewTeamBtn');
    const closeTeamModal = document.getElementById('closeTeamModal');
    const teamListContainer = document.getElementById('teamListContainer');

    const teamData = [
        { name: "Alex Johnson", role: "UI Designer", status: "online", avatar: "AJ" },
        { name: "Sarah Williams", role: "Frontend Dev", status: "busy", avatar: "SW" },
        { name: "David Miller", role: "Backend Dev", status: "offline", avatar: "DM" },
        { name: "Mike Davis", role: "Product Manager", status: "online", avatar: "MD" },
        { name: "Anna Tailor", role: "QA Engineer", status: "offline", avatar: "AT" }
    ];

    function renderTeamList(specificNames = null) {
        if (!teamListContainer) return;
        teamListContainer.innerHTML = '';
        
        let displayList = teamData;

        // If specific names are provided (from task click), filter or generate them
        if (specificNames && Array.isArray(specificNames) && specificNames.length > 0) {
            displayList = specificNames.map(name => {
                // Find existing member data or create dummy data
                const existing = teamData.find(m => m.name.includes(name) || m.name === name);
                if (existing) return existing;
                
                // Parse simple name to initials
                const parts = name.split(' ');
                const avatar = parts.length > 1 ? parts[0][0] + parts[1][0] : name.substring(0, 2).toUpperCase();
                
                return {
                    name: name,
                    role: "Team Member", 
                    status: Math.random() > 0.5 ? "online" : "offline",
                    avatar: avatar
                };
            });
        }
        
        displayList.forEach(member => {
            const el = document.createElement('div');
            el.className = 'team-member-item';
            
            // Status Color
            let statusColor = '#9ca3af'; // offline
            if(member.status === 'online') statusColor = '#16a34a';
            if(member.status === 'busy') statusColor = '#ca8a04';

            el.innerHTML = `
                <div class="member-avatar" style="background:${stringToColor(member.name)}">
                    ${member.avatar}
                    <span class="status-dot" style="background:${statusColor}"></span>
                </div>
                <div class="member-info">
                    <h4>${member.name}</h4>
                    <p>${member.role}</p>
                </div>
                <div class="member-status-text" style="color:${statusColor}">
                    ${member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                </div>
            `;
            teamListContainer.appendChild(el);
        });
    }

    // Helper to generate consistent pastel colors from string
    function stringToColor(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
        return '#' + "00000".substring(0, 6 - c.length) + c;
    }

    if (teamModal) {
        if (viewTeamBtn) {
            viewTeamBtn.addEventListener('click', (e) => {
                e.preventDefault();
                renderTeamList();
                teamModal.classList.add('open');
            });
        }

        if (closeTeamModal) {
            closeTeamModal.addEventListener('click', () => {
                teamModal.classList.remove('open');
            });
        }

        teamModal.addEventListener('click', (e) => {
            if (e.target === teamModal) teamModal.classList.remove('open');
        });

        // Add handler for task assignee click (delegation)
        // Attached to document to ensure it catches clicks even if DOM layout changes
        document.addEventListener('click', (e) => {
            const assigneeBadge = e.target.closest('.task-assignee');
            const taskListRow = e.target.closest('.task-list-row');
            
            if (taskListRow) {
                const modal = document.getElementById('assignedTaskModal');
                if (modal) {
                    const taskName = taskListRow.querySelector('td:nth-child(1)').textContent.trim();
                    const priority = taskListRow.querySelector('td:nth-child(2)').textContent.trim();
                    const date = taskListRow.querySelector('td:nth-child(3)').textContent.trim();
                    const time = taskListRow.querySelector('td:nth-child(4)').textContent.trim();
                    const status = taskListRow.querySelector('td:nth-child(6)').textContent.trim();
                    
                    document.getElementById('atmTaskName').textContent = taskName;
                    
                    // Add some simulated details based on the task name
                    const detailsMap = {
                        "Finalize Presentation Slides": "Please carefully review the final draft of the Q3 presentation slides. Ensure all graphs are updated with the latest sales figures and that the formatting strictly adheres to the new brand guidelines.",
                        "Respond to Client Emails": "Go through the support inbox and prioritize all high-severity tickets and client onboarding questions. Make sure to CC the project manager on any responses involving custom quotes or SLA agreements.",
                        "Update Social Media Profiles": "Update the banners and bio links across LinkedIn, Twitter, and Facebook to match the new Q4 marketing campaign. Draft and schedule the announcement posts outlining the new feature releases."
                    };
                    const defaultDetail = "This task has been assigned to you. Please review the requirements, collaborate with the tagged team members, and ensure that all deliverables are met by the due date. Reach out to your manager if you face any blockers.";
                    document.getElementById('atmTaskDetails').textContent = detailsMap[taskName] || defaultDetail;
                    
                    const badgeClass = priority.toLowerCase().includes('high') ? 'var(--danger-color)' : 
                                       priority.toLowerCase().includes('medium') ? 'var(--warning-color)' : 
                                       'var(--success-color)';
                    document.getElementById('atmPriority').innerHTML = `<span style="background:${badgeClass}; color:#fff; padding:3px 8px; border-radius:4px; font-size:0.8rem;">${priority}</span>`;
                    
                    document.getElementById('atmStatus').textContent = status;
                    document.getElementById('atmDate').textContent = date;
                    document.getElementById('atmTime').textContent = time;
                    
                    // Parse assigned team members from the row
                    const membersContainer = document.getElementById('atmAssignees');
                    membersContainer.innerHTML = '';
                    
                    const avatarsContainer = taskListRow.querySelector('td:nth-child(5) .el-155');
                    const textSpan = taskListRow.querySelector('td:nth-child(5) span');
                    
                    if (avatarsContainer) {
                        const imgs = avatarsContainer.querySelectorAll('img');
                        imgs.forEach((img, index) => {
                            const clone = img.cloneNode(true);
                            clone.style.width = '36px';
                            clone.style.height = '36px';
                            clone.style.borderRadius = '50%';
                            clone.style.border = '2px solid white';
                            clone.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                            clone.style.position = 'relative';
                            clone.style.zIndex = imgs.length - index;
                            if (index > 0) {
                                clone.style.marginLeft = '-12px';
                            }
                            membersContainer.appendChild(clone);
                        });
                    }
                    
                    if (textSpan) {
                         const span = document.createElement('span');
                         span.textContent = textSpan.textContent.trim();
                         span.style.alignSelf = 'center';
                         span.style.fontWeight = '700';
                         span.style.fontSize = '0.9rem';
                         span.style.color = '#334155';
                         span.style.marginLeft = '0.75rem';
                         membersContainer.appendChild(span);
                    }
                    
                    modal.classList.add('visible', 'open');
                }
            } else if (assigneeBadge) {
                const teamModal = document.getElementById('teamModal');
                if (teamModal) {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    // Parse data-assignees
                    let assignees = null;
                    try {
                        const attr = assigneeBadge.getAttribute('data-assignees');
                        if (attr) assignees = JSON.parse(attr);
                    } catch(err) {
                        console.error("Error parsing assignees", err);
                    }
                    
                    // If parsing failed or no attribute, fall back to title or text
                    if (!assignees) {
                         // Simple fallback
                         const text = assigneeBadge.innerText.trim();
                         assignees = [text]; // Use the displayed text as the name to look up
                    }
                    
                    // Ensure renderTeamList is accessible
                    if (typeof renderTeamList === 'function') {
                        renderTeamList(assignees);
                        teamModal.classList.add('open');
                    }
                }
            }
        });
    }

    const assignedTaskModal = document.getElementById('assignedTaskModal');
    const closeAssignedTaskModal = document.getElementById('closeAssignedTaskModal');
    if (assignedTaskModal) {
        if (closeAssignedTaskModal) {
            closeAssignedTaskModal.addEventListener('click', () => {
                assignedTaskModal.classList.remove('visible', 'open');
            });
        }
        assignedTaskModal.addEventListener('click', (e) => {
            if (e.target === assignedTaskModal) {
                assignedTaskModal.classList.remove('visible', 'open');
            }
        });
    }

    // --- HR Corner Logic ---
    let latestHRNotification = null; // Store active notification
    // Helper to set from other scope
    window.setLatestHRNotification = (data) => {
        latestHRNotification = data;
        if(window.updateHRCornerDisplay) window.updateHRCornerDisplay();
    };

    const hrPolicyText = document.getElementById('hrPolicyText');
    const hrCard = document.querySelector('.hr-card');
    const editHrBtn = document.getElementById('editHrPolicyBtn');
    
    // Default list
    const policies = [
        "🏢 1. Emp. Basics: Effective 1 Jan '26 | 3-Mo Probation (No Leave) | Applies to All",
        "⏰ 2. Schedule: 9 Hrs/Day | Lunch 1:30-2:00 | Tea 4:00-4:15 | Late: 10m Grace, 3 Marks=1/2 Day",
        "💰 3. Salary: Paid 12-15th | Arrears 25th | PF/TDS Deducted | Perf. Based Hike",
        "📊 4. Appraisal: 2x/Year (>1yr) | Hike 0-30% | +5% Promotion | PIP Policy",
        "🏖️ 5. Leaves: 12 Annual + 6 Sick | Maternity (Act) | Unapproved = Salary Ded.",
        "⏱️ 6. Overtime: >1.5 Hrs | Food+Cab >10 PM | Female Staff Cab >9 PM",
        "🎁 7. Incentives: Project ₹5k-50k | Referral ₹1k-5k | Diwali Bonus (Tenure)",
        "🏠 8. Remote: Eligible >6 Mo | Manager Approval | Own Internet | Confidentiality",
        "🔒 9. Rules: No Harassment/Drugs | Anti-Bribery | Confidential | Pro Dress Code",
        "📄 10. Notice: 1 Month Mandatory | Sudden Exit: Dues Forfeited"
    ];

    if (hrPolicyText) {
        let policyIndex = 0;
        let intervalId = null;

        function updateHRCornerDisplay() {
            // Check for unaccepted policies FIRST
            const pendingPolicy = mandatoryPolicies.find(p => !p.accepted);
            
            if (pendingPolicy) {
                // Stop rotation if it was running
                if (intervalId) { clearInterval(intervalId); intervalId = null; }
                
                // Show Pending Policy with ACCEPT BUTTON
                const card = document.querySelector('.hr-card');
                const iconBox = card.querySelector('.icon-box');
                const announcementEl = document.getElementById('hrAnnouncement');
                if (announcementEl) announcementEl.style.display = 'flex';
                
                // Ensure visibility (in case rotation hid it)
                hrPolicyText.style.opacity = '1';
                hrPolicyText.style.transform = 'translateY(0)';
                
                hrPolicyText.innerHTML = `
                    <div style="font-size:0.75rem; color:#ca8a04; font-weight:600; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:0.5rem;">
                        <i class="fa-solid fa-bullhorn"></i> Latest Announcement
                    </div>
                    <div style="padding-bottom: 0.5rem; line-height: 1.3;">
                        ${pendingPolicy.title}
                    </div>
                    <button id="cornerAcceptBtn" class="policy-btn primary" style="
                        margin-top: 0.5rem; 
                        padding: 0.3rem 0.8rem; 
                        font-size: 0.75rem; 
                        animation: pulse 1.5s infinite;
                        width: auto;
                        display: inline-block;
                        height: auto;
                        min-height: unset;
                        box-shadow: 0 0 10px rgba(37, 99, 235, 0.3);
                    ">
                        Review & Accept
                    </button>
                `;
                
                // Card Border Highlight
                card.style.border = '1px solid #ca8a04';
                card.style.boxShadow = '0 0 15px rgba(202, 138, 4, 0.15)';
                
                // Adjust styles for single item view
                hrPolicyText.style.fontSize = '1.1rem';
                hrPolicyText.style.lineHeight = '1.2';
                iconBox.style.transform = 'scale(0.8)';
                iconBox.style.marginBottom = '2px';
                
                // Attach Event
                const btn = document.getElementById('cornerAcceptBtn');
                if(btn) {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        // Open modal
                        const idx = mandatoryPolicies.indexOf(pendingPolicy);
                        loadPolicy(idx); 
                        policyModal.classList.add('visible');
                        policyModal.classList.add('open'); 
                    });
                }
                
            } else if (latestHRNotification && !latestHRNotification.acknowledged) {
                 // --- Show New Notification ---
                if (intervalId) { clearInterval(intervalId); intervalId = null; }
                
                const card = document.querySelector('.hr-card');
                const iconBox = card.querySelector('.icon-box');
                const announcementEl = document.getElementById('hrAnnouncement');
                if (announcementEl) announcementEl.style.display = 'flex';
                const notif = latestHRNotification;
                
                 // Ensure visibility
                hrPolicyText.style.opacity = '1';
                hrPolicyText.style.transform = 'translateY(0)';
                
                // Color based on type
                let typeColor = '#3b82f6'; 
                let typeIcon = '<i class="fa-solid fa-circle-info"></i>';
                if(notif.type === 'warning') { typeColor = '#ca8a04'; typeIcon = '<i class="fa-solid fa-triangle-exclamation"></i>'; }
                if(notif.type === 'success') { typeColor = '#16a34a'; typeIcon = '<i class="fa-solid fa-check-circle"></i>'; }

                hrPolicyText.innerHTML = `
                    <div style="font-size:0.75rem; color:${typeColor}; font-weight:600; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:2px;">
                        ${typeIcon} Latest Announcement
                    </div>
                    ${notif.title}
                    <button id="cornerAckBtn" class="policy-btn secondary" style="
                        margin-top: 6px; 
                        padding: 0.3rem 0.8rem; 
                        font-size: 0.75rem; 
                        width: auto;
                        display: inline-block;
                        height: auto;
                        min-height: unset;
                        background: rgba(255,255,255,0.9);
                        color: #1f2937;
                        border: 1px solid #d1d5db;
                        cursor: pointer;
                    ">
                        <i class="fa-regular fa-bell"></i> Open Notifications
                    </button>
                `;
                
                // Card Border Highlight
                card.style.border = `1px solid ${typeColor}`;
                card.style.boxShadow = `0 0 10px ${typeColor}20`; // Hex alpha
                
                // Adjust styles
                hrPolicyText.style.fontSize = '1.1rem';
                hrPolicyText.style.lineHeight = '1.2';
                iconBox.style.transform = 'scale(0.8)';
                iconBox.style.marginBottom = '2px';
                
                 // Attach Event
                const btn = document.getElementById('cornerAckBtn');
                if(btn) {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        // Mark as acknowledged (clears it from this card)
                        latestHRNotification.acknowledged = true;
                        updateHRCornerDisplay(); 

                        // Open Notification Drawer by triggering the bell click
                        const notifBtn = document.getElementById('notifBtn');
                        if(notifBtn) notifBtn.click(); 
                    });
                }

            } else {
                // All accepted -> Run Rotation
                const card = document.querySelector('.hr-card');
                const announcementEl = document.getElementById('hrAnnouncement');
                if (announcementEl) announcementEl.style.display = 'none';
                
                if(card) {
                     card.style.border = ''; // Reset
                     card.style.boxShadow = '';
                }
                if (!intervalId) startRotation();
            }
        }

        function showPolicy(index) {
            // Safety check
            if(!policies || policies.length === 0) return;
            
            const text = policies[index];
            const length = text.length;
            const card = document.querySelector('.hr-card');
            const iconBox = card.querySelector('.icon-box');
            
            // Allow transition 
            iconBox.style.transition = 'all 0.5s ease';
            hrPolicyText.style.transition = 'all 0.5s ease';

            // Dynamic Sizing Logic
            if (length > 100) {
                hrPolicyText.style.fontSize = '0.95rem'; hrPolicyText.style.lineHeight = '1.2';
                iconBox.style.transform = 'scale(0.7)'; iconBox.style.marginBottom = '-12px'; iconBox.style.opacity = '0.8';
            } else if (length > 60) {
                hrPolicyText.style.fontSize = '1.1rem'; hrPolicyText.style.lineHeight = '1.3';
                iconBox.style.transform = 'scale(0.8)'; iconBox.style.marginBottom = '0px'; iconBox.style.opacity = '1';
            } else {
                hrPolicyText.style.fontSize = '1.6rem'; hrPolicyText.style.lineHeight = '1.4';
                iconBox.style.transform = 'scale(1)'; iconBox.style.marginBottom = '0.75rem'; iconBox.style.opacity = '1';
            }

            hrPolicyText.style.opacity = '0';
            hrPolicyText.style.transform = 'translateY(10px)';
            
            setTimeout(() => {
                hrPolicyText.textContent = text;
                hrPolicyText.style.opacity = '1';
                hrPolicyText.style.transform = 'translateY(0)';
            }, 400);
        }

        function startRotation() {
            // First show immediately
            showPolicy(policyIndex);
            
            if (intervalId) clearInterval(intervalId);
            intervalId = setInterval(() => {
                policyIndex = (policyIndex + 1) % policies.length;
                showPolicy(policyIndex);
            }, 5000); 
        }

        // Initial Logic Check
        updateHRCornerDisplay();
        
        // Hook into renderPolicySteps to update corner whenever progress changes
        // We override the function to also call our update logic
        // (Wait until renderPolicySteps is defined below, or define a wrapper)
        // Since renderPolicySteps is defined later, we use a timeout or poll? 
        // Better: We see renderPolicySteps is defined below. We can assign a listener or just ensure 
        // when loadPolicy/accept happens, we call updateHRCornerDisplay().
        // We will modify the 'Next Button Logic' below to call updateHRCornerDisplay().

        // Edit/Post functionality -> linked to Policy Upload System
        if (editHrBtn) {
            editHrBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const uploadModal = document.getElementById('uploadPolicyModal');
                if(uploadModal) {
                    uploadModal.classList.add('visible');
                    uploadModal.classList.add('open'); 
                }
            });
        }
        
        // Expose update function to global scope or attach to window so later functions can call it?
        // Or simply attach it to the window object to be safe
        window.updateHRCornerDisplay = updateHRCornerDisplay;
    }

    // --- Policy Acknowledgement System ---
    const policyModal = document.getElementById('policyModal');
    const openPolicyBtn = document.getElementById('openPolicyBtn');
    const closePolicyBtn = document.getElementById('closePolicyModal');
    
    // UI Elements
    const policyTitleDisplay = document.getElementById('policyTitleDisplay');
    const policyVersionDisplay = document.getElementById('policyVersionDisplay');
    const policyContentArea = document.getElementById('policyContentArea');
    const policyTextContent = document.getElementById('policyTextContent');
    const acceptanceWrapper = document.getElementById('acceptanceWrapper');
    const scrollWarning = document.getElementById('scrollWarning');
    const policyAckCheckbox = document.getElementById('policyAckCheckbox');
    const nextPolicyBtn = document.getElementById('nextPolicyBtn');
    const policyNameLabel = document.getElementById('policyNameLabel');
    const policyBadge = document.getElementById('policyBadge');
    
    // Progress UI
    const policyStepsList = document.getElementById('policyStepsList');
    const policyStepText = document.getElementById('policyStepText');
    const policyProgressPercent = document.getElementById('policyProgressPercent');
    const policyProgressFill = document.getElementById('policyProgressFill');

    // Data


    let currentPolicyIndex = 0;

    function renderPolicySteps() {
        if(!policyStepsList) return;
        policyStepsList.innerHTML = '';
        mandatoryPolicies.forEach((p, index) => {
            const el = document.createElement('div');
            el.className = `policy-step-item ${index === currentPolicyIndex ? 'active' : ''} ${p.accepted ? 'completed' : ''}`;
            
            // Icon
            let iconContent = index + 1;
            if(p.accepted) iconContent = '<i class="fa-solid fa-check"></i>';
            else if(index === currentPolicyIndex) iconContent = '<i class="fa-solid fa-play" style="font-size:0.6rem"></i>';
            else if(index > currentPolicyIndex) iconContent = '<i class="fa-solid fa-lock"></i>';

            el.innerHTML = `
                <div class="step-icon">${iconContent}</div>
                <div class="step-label">${p.title}</div>
            `;
            policyStepsList.appendChild(el);
        });
        
        // Update Progress Bar
        const acceptedCount = mandatoryPolicies.filter(p => p.accepted).length;
        const total = mandatoryPolicies.length;
        const pct = Math.round((acceptedCount / total) * 100);
        
        if(policyStepText) policyStepText.textContent = `Step ${currentPolicyIndex + 1} of ${total}`;
        if(policyProgressPercent) policyProgressPercent.textContent = `${pct}%`;
        if(policyProgressFill) policyProgressFill.style.width = `${pct}%`;
        
        if (policyBadge) {
             const pending = total - acceptedCount;
             if (pending > 0) {
                 policyBadge.style.display = 'flex';
                 policyBadge.textContent = pending;
             } else {
                 policyBadge.style.display = 'none';
             }
        }
        
        // Update HR Corner as well
        if(window.updateHRCornerDisplay) window.updateHRCornerDisplay();
    }

    function loadPolicy(index) {
        if (index < 0 || index >= mandatoryPolicies.length) return;
        
        const p = mandatoryPolicies[index];
        currentPolicyIndex = index;
        
        // Content
        policyTitleDisplay.textContent = p.title;
        policyVersionDisplay.textContent = p.version;
        policyTextContent.innerHTML = p.content;
        policyNameLabel.textContent = p.title;
        
        // Reset scroll
        policyContentArea.scrollTop = 0;
        
        // Reset controls
        policyAckCheckbox.checked = p.accepted;
        policyAckCheckbox.disabled = true; // Always disable initially until scroll
        nextPolicyBtn.disabled = true;

        if (p.accepted) {
            // If already accepted, allow moving freely
            policyAckCheckbox.disabled = true; // Keep checked and disabled
            nextPolicyBtn.disabled = false;
            nextPolicyBtn.textContent = index === mandatoryPolicies.length - 1 ? "Close" : "Next Policy";
            acceptanceWrapper.classList.remove('disabled');
            scrollWarning.style.display = 'none';
        } else {
             nextPolicyBtn.textContent = index === mandatoryPolicies.length - 1 ? "Accept & Finish" : "Accept & Continue";
             acceptanceWrapper.classList.add('disabled');
             scrollWarning.style.display = 'flex';
             
             // Check if content fits without scrolling (more forgiving: 50px tolerance)
             setTimeout(() => {
                 if (policyContentArea.scrollHeight <= policyContentArea.clientHeight + 50) {
                     policyAckCheckbox.disabled = false;
                     acceptanceWrapper.classList.remove('disabled');
                     scrollWarning.style.display = 'none';
                 }
             }, 300); // Increased delay slightly to ensure render
        }
        
        renderPolicySteps();
    }

    // Scroll Detection
    if(policyContentArea) {
        policyContentArea.addEventListener('scroll', () => {
            const p = mandatoryPolicies[currentPolicyIndex];
            if (p.accepted) return; // Already done

            // Check if scrolled to bottom with generous tolerance (80px)
            // Or if the content is so short that we are effectively at the bottom
            const distanceToBottom = policyContentArea.scrollHeight - (policyContentArea.scrollTop + policyContentArea.clientHeight);
            
            if (distanceToBottom <= 80 || policyContentArea.scrollHeight <= policyContentArea.clientHeight + 50) {
                // Scrolled to bottom or content is short
                if (policyAckCheckbox.disabled) {
                    policyAckCheckbox.disabled = false;
                    acceptanceWrapper.classList.remove('disabled');
                    scrollWarning.style.display = 'none';
                    // Optional: Highlight checkbox
                    policyAckCheckbox.parentElement.style.animation = 'pulse 1s';
                }
            }
        });
    }

    // Checkbox Logic
    if(policyAckCheckbox) {
        policyAckCheckbox.addEventListener('change', (e) => {
            nextPolicyBtn.disabled = !e.target.checked;
        });
    }

    // Next Button Logic
    if(nextPolicyBtn) {
        nextPolicyBtn.addEventListener('click', () => {
             // Mark current as accepted
             mandatoryPolicies[currentPolicyIndex].accepted = true;
             
             // Check if last
             if (currentPolicyIndex === mandatoryPolicies.length - 1) {
                 // Close
                 closePolicyModal.click();
                 renderPolicySteps(); // Update final badge
                 alert("All policies acknowledged successfully!");
             } else {
                 // Next
                 loadPolicy(currentPolicyIndex + 1);
             }
        });
    }

    // Modal Controls
    if(openPolicyBtn && policyModal) {
        openPolicyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            // Find first unaccepted or start at 0
            const firstPending = mandatoryPolicies.findIndex(p => !p.accepted);
            loadPolicy(firstPending !== -1 ? firstPending : 0);
            policyModal.classList.add('visible');
            policyModal.classList.add('open'); 
        });
    }

    if(closePolicyBtn) {
        closePolicyBtn.addEventListener('click', () => {
            policyModal.classList.remove('visible');
            policyModal.classList.remove('open');
        });
    }

    // Upload Logic (Mock)
    const hrUploadBtn = document.getElementById('hrUploadBtn');
    const uploadModal = document.getElementById('uploadPolicyModal');
    const closeUploadModal = document.getElementById('closeUploadModal');
    const submitNewPolicy = document.getElementById('submitNewPolicy');

    if(hrUploadBtn && uploadModal) {
        hrUploadBtn.addEventListener('click', () => {
            uploadModal.classList.add('visible');
             uploadModal.classList.add('open'); 
        });
        
        if (closeUploadModal) {
            closeUploadModal.addEventListener('click', () => {
                uploadModal.classList.remove('visible');
                 uploadModal.classList.remove('open'); 
            });
        }
        
        if (submitNewPolicy) {
            submitNewPolicy.addEventListener('click', () => {
                 const title = document.getElementById('upPolicyTitle').value;
                 const version = document.getElementById('upPolicyVersion').value;
                 const content = document.getElementById('upPolicyContent').value;
                 
                 if (title && content) {
                     const newId = mandatoryPolicies.length + 1;
                     mandatoryPolicies.push({
                         id: newId,
                         title: title,
                         version: version || "v1.0",
                         content: `<h3>${newId}. ${title}</h3><p>${content.replace(/\n/g, '<br>')}</p><br><br><br><br><p><em>End of Section.</em></p>`,
                         accepted: false
                     });
                     
                     alert("Policy Uploaded Successfully!");
                     uploadModal.classList.remove('visible');
                      uploadModal.classList.remove('open'); 
                     // Refresh current view if open
                     renderPolicySteps();
                 } else {
                     alert("Please fill in Title and Content");
                 }
            });
        }
    }

    // Init
    renderTasks('daily');
    // Initial Badge Update
    renderPolicySteps();

    // --- Custom Header Time Logic ---
    function updateHeaderTime() {
        const now = new Date();
        
        // Timeline & Greeting logic
        let hoursRaw = now.getHours();
        const headerEl = document.querySelector('.custom-header');
        const greetingTextEl = document.querySelector('.greeting-text');
        
        let themeClass = '';
        let greeting = 'Good ';

        if (hoursRaw >= 5 && hoursRaw < 12) {
            themeClass = 'theme-morning';
            greeting += 'Morning ,';
        } else if (hoursRaw >= 12 && hoursRaw < 17) {
            themeClass = 'theme-afternoon';
            greeting += 'Afternoon ,';
        } else if (hoursRaw >= 17 && hoursRaw < 20) {
            themeClass = 'theme-evening';
            greeting += 'Evening ,';
        } else {
            themeClass = 'theme-night';
            greeting += 'Evening ,';
        }
        
        // Festival logic overrides timeline
        const currentMonth = now.getMonth() + 1;
        const currentDate = now.getDate();
        
        if (currentMonth === 12 && currentDate === 25) {
            themeClass = 'theme-christmas';
            greeting = 'Merry Christmas ,';
        } else if (currentMonth === 1 && currentDate === 26) {
            themeClass = 'theme-republic';
            greeting = 'Happy Republic Day ,';
        } else if (currentMonth === 10 && currentDate >= 29) { // Example for Diwali timeframe
            themeClass = 'theme-diwali';
            greeting = 'Happy Diwali ,';
        } else if (currentMonth === 3 && currentDate >= 20 && currentDate <= 25) { // Example for Holi 
            themeClass = 'theme-holi';
            greeting = 'Happy Holi ,';
        }
        
        if (greetingTextEl && greetingTextEl.textContent !== greeting) {
             greetingTextEl.textContent = greeting;
        }
        
        if (headerEl && !headerEl.classList.contains(themeClass)) {
            // Remove previous theme classes
            headerEl.className = headerEl.className.replace(/\btheme-\S+/g, '').trim();
            headerEl.classList.add(themeClass);
        }

        let hours = hoursRaw;
        let minutes = now.getMinutes();
        let seconds = now.getSeconds();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        
        hours = hours % 12;
        hours = hours ? hours : 12; 
        minutes = minutes < 10 ? '0' + minutes : minutes;
        seconds = seconds < 10 ? '0' + seconds : seconds;
        
        const timeStr = hours + ':' + minutes + ':' + seconds + ' ' + ampm;
        const currentTimeEl = document.getElementById('currentTime');
        if (currentTimeEl) currentTimeEl.textContent = timeStr;
        
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayName = days[now.getDay()];
        const year = now.getFullYear();
        let month = now.getMonth() + 1;
        let date = now.getDate();
        
        month = month < 10 ? '0' + month : month;
        date = date < 10 ? '0' + date : date;
        
        const dateStr = dayName + ', ' + year + '-' + month + '-' + date;
        const currentDateEl = document.getElementById('currentDate');
        if (currentDateEl) currentDateEl.textContent = dateStr;
    }
    
    setInterval(updateHeaderTime, 1000);
    updateHeaderTime();

    // Punch In / Punch Out Toggle Logic
    const punchBtn = document.getElementById('punchBtn');
    const punchIcon = document.getElementById('punchIcon');
    const punchText = document.getElementById('punchText');
    
    let isPunchedIn = false; // Initial state: Not punched in, showing "Punch In" option

    // Shift Timer Countdown (9 AM to 6 PM)
    function updateShiftTimer() {
        const now = new Date();
        const endOfShift = new Date(now);
        endOfShift.setHours(18, 0, 0, 0); // 6:00 PM
        
        let diff = Math.floor((endOfShift - now) / 1000);
        
        const shiftTimerEl = document.getElementById('shiftTimer');
        const shiftTextLabel = document.getElementById('shiftTextLabel');
        const shiftTimerContainer = document.getElementById('shiftTimerContainer');
        const shiftTimerIcon = document.getElementById('shiftTimerIcon');

        if (diff <= 0 && isPunchedIn) {
            // Overtime logic
            let overtimeSeconds = Math.abs(diff);
            let h = Math.floor(overtimeSeconds / 3600);
            let m = Math.floor((overtimeSeconds % 3600) / 60);
            let s = overtimeSeconds % 60;
            
            h = h < 10 ? '0' + h : h;
            m = m < 10 ? '0' + m : m;
            s = s < 10 ? '0' + s : s;
            
            if (shiftTimerEl) shiftTimerEl.textContent = h + ' : ' + m + ' : ' + s;
            if (shiftTextLabel) shiftTextLabel.textContent = 'Overtime: ';
            
            if (shiftTimerContainer) shiftTimerContainer.classList.add('overtime-active');
            if (shiftTimerIcon) {
                shiftTimerIcon.classList.remove('fa-hourglass-half');
                shiftTimerIcon.classList.add('fa-hourglass');
            }
        } else {
            // Normal shift countdown logic
            let shiftRemaining = Math.max(0, diff);
            let h = Math.floor(shiftRemaining / 3600);
            let m = Math.floor((shiftRemaining % 3600) / 60);
            let s = shiftRemaining % 60;
            
            h = h < 10 ? '0' + h : h;
            m = m < 10 ? '0' + m : m;
            s = s < 10 ? '0' + s : s;
            
            if (shiftTimerEl) shiftTimerEl.textContent = h + ':' + m + ':' + s;
            if (shiftTextLabel) shiftTextLabel.textContent = 'Shift ends in: ';
            
            if (shiftTimerContainer) shiftTimerContainer.classList.remove('overtime-active');
            if (shiftTimerIcon) {
                shiftTimerIcon.classList.remove('fa-hourglass');
                shiftTimerIcon.classList.add('fa-hourglass-half');
            }
        }
    }
    setInterval(updateShiftTimer, 1000);
    updateShiftTimer();

    function executePunchIn() {
        isPunchedIn = true;
        
        punchBtn.classList.remove('punch-in-state');
        punchBtn.classList.add('punch-out-state');
        
        if (punchIcon) {
            punchIcon.classList.remove('fa-right-to-bracket');
            punchIcon.classList.add('fa-right-from-bracket');
        }
        
        if (punchText) {
            punchText.textContent = 'Punch Out';
        }
    }

    function executePunchOut() {
        isPunchedIn = false;
        
        punchBtn.classList.remove('punch-out-state');
        punchBtn.classList.add('punch-in-state');
        
        if (punchIcon) {
            punchIcon.classList.remove('fa-right-from-bracket');
            punchIcon.classList.add('fa-right-to-bracket');
        }
        
        if (punchText) {
            punchText.textContent = 'Punch In';
        }
    }

    if (punchBtn) {
        punchBtn.addEventListener('click', () => {
            if (isPunchedIn) {
                // User is trying to punch out, enforce HR policy/notification rule
                const unacceptedPolicy = mandatoryPolicies.some(p => !p.accepted);
                const unacknowledgedNotif = latestHRNotification && !latestHRNotification.acknowledged;
                
                if (unacceptedPolicy || unacknowledgedNotif) {
                    alert("You cannot punch out yet. Please review and accept all pending HR policies and notifications in the HR Corner.");
                    return; // Stop here, do not toggle state
                }
                const punchOutModal = document.getElementById('punchOutModal');
                if (punchOutModal) {
                    punchOutModal.classList.add('visible');
                    punchOutModal.classList.add('open');
                    
                    const statusText = document.getElementById('punchOutStatus');
                    const video = document.getElementById('cameraPreviewOut');
                    const canvas = document.getElementById('cameraCanvasOut');
                    const grantBtn = document.getElementById('grantAccessBtnOut');
                    const capturePicBtnOut = document.getElementById('capturePicBtnOut');
                    const retakeWrapperOut = document.getElementById('retakeWrapperOut');
                    const submitBtn = document.getElementById('submitPunchOutBtn');
                    const summaryTA = document.getElementById('punchOutSummary');
                    
                    if (statusText) statusText.style.display = 'none';
                    if (video) {
                        video.style.display = 'none';
                        if (video.srcObject) {
                            video.srcObject.getTracks().forEach(track => track.stop());
                            video.srcObject = null;
                        }
                    }
                    if (canvas) canvas.style.display = 'none';
                    if (retakeWrapperOut) retakeWrapperOut.style.display = 'none';
                    if (capturePicBtnOut) capturePicBtnOut.style.display = 'none';
                    
                    if (submitBtn) {
                        submitBtn.style.display = 'none';
                        submitBtn.disabled = true;
                    }
                    
                    if (summaryTA) {
                        summaryTA.value = '';
                        const wc = document.getElementById('wordCount');
                        if (wc) wc.textContent = '0';
                    }
                    
                    if (localStorage.getItem('punchInAccessGranted') === 'true') {
                        if (grantBtn) grantBtn.style.display = 'none';
                        requestPunchOutAccess();
                    } else {
                        if (grantBtn) {
                            grantBtn.style.display = 'flex';
                            grantBtn.textContent = 'Grant Camera & Location Access';
                        }
                    }
                } else {
                    executePunchOut();
                }
            } else {
                // User is trying to punch in, open modal to ask for camera and location
                const punchInModal = document.getElementById('punchInModal');
                if (punchInModal) {
                    punchInModal.classList.add('visible');
                    punchInModal.classList.add('open');
                    
                    const video = document.getElementById('cameraPreview');
                    const canvas = document.getElementById('cameraCanvas');
                    const grantBtn = document.getElementById('grantAccessBtn');
                    const clickPicBtn = document.getElementById('clickPicBtn');
                    const takePhotoBtn = document.getElementById('takePhotoBtnClick');
                    const camControls = document.getElementById('cameraControlsGrp');
                    const camPlaceholder = document.getElementById('cameraPlaceholder');
                    
                    if (video) {
                        video.style.display = 'none';
                        if (video.srcObject) {
                            video.srcObject.getTracks().forEach(track => track.stop());
                            video.srcObject = null;
                        }
                    }
                    if (canvas) canvas.style.display = 'none';
                    if (camControls) {
                        camControls.style.pointerEvents = 'none';
                        camControls.style.opacity = '0.5';
                    }
                    if (camPlaceholder) {
                        camPlaceholder.innerHTML = `<i class="fa-solid fa-camera-viewfinder" style="font-size: 3rem; margin-bottom: 12px; opacity: 0.7;"></i>
                                                    <span style="font-size: 0.9rem; font-weight: 500; letter-spacing: 0.5px;">Camera Feed Offline</span>`;
                    }
                    
                    if (clickPicBtn) {
                        clickPicBtn.style.display = 'flex';
                        clickPicBtn.textContent = 'PLEASE TAKE A PHOTO';
                        clickPicBtn.classList.remove('active');
                        clickPicBtn.disabled = true;
                    }
                    
                    if (takePhotoBtn) takePhotoBtn.style.display = 'none';
                    
                    if (localStorage.getItem('punchInAccessGranted') === 'true') {
                        if (grantBtn) grantBtn.style.display = 'none';
                        if (clickPicBtn) clickPicBtn.style.display = 'flex';
                        requestPunchInAccess();
                    } else {
                        if (grantBtn) {
                            grantBtn.style.display = 'flex';
                            grantBtn.textContent = 'Grant Camera & Location Access';
                        }
                        if (clickPicBtn) clickPicBtn.style.display = 'none';
                    }
                } else {
                    executePunchIn();
                }
            }
        });
    }

    function calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371e3; // metres
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    async function requestPunchInAccess() {
        const video = document.getElementById('cameraPreview');
        const grantBtn = document.getElementById('grantAccessBtn');
        const clickPicBtn = document.getElementById('clickPicBtn');
        const takePhotoBtn = document.getElementById('takePhotoBtnClick');
        
        const geoCoordsText = document.getElementById('geoCoordsText');
        const geoAddressText = document.getElementById('geoAddressText');
        const geoStatusBanner = document.getElementById('geoStatusBanner');
        const geoStatusIcon = document.getElementById('geoStatusIcon');
        const geoStatusText = document.getElementById('geoStatusText');
        
        if (geoStatusBanner) geoStatusBanner.style.display = 'none';
        
        if (grantBtn) grantBtn.style.display = 'none';
        if (clickPicBtn) {
            clickPicBtn.style.display = 'flex';
            clickPicBtn.textContent = 'Requesting access...';
            clickPicBtn.disabled = true;
        }
        
        try {
            const locationPromise = new Promise((resolve, reject) => {
                if (!navigator.geolocation) {
                    reject(new Error("Geolocation not supported."));
                } else {
                    navigator.geolocation.getCurrentPosition(resolve, reject, {
                        enableHighAccuracy: false,
                        timeout: 10000, 
                        maximumAge: 60000
                    });
                }
            });
            
            const cameraPromise = navigator.mediaDevices && navigator.mediaDevices.getUserMedia 
                ? navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } })
                : Promise.reject(new Error("Camera API not supported."));

            const stream = await cameraPromise;
            if (video) {
                video.srcObject = stream;
                video.style.display = 'block';
            }
            
            const camControls = document.getElementById('cameraControlsGrp');
            if (camControls) {
                camControls.style.pointerEvents = 'auto';
                camControls.style.opacity = '1';
            }

            localStorage.setItem('punchInAccessGranted', 'true');

            if (clickPicBtn) clickPicBtn.textContent = 'Fetching location...';
            const position = await locationPromise;
            
            if (position && position.coords) {
                const userLat = position.coords.latitude;
                const userLon = position.coords.longitude;
                // Target Office coordinates
                const officeLat = 28.636937;
                const officeLon = 77.302613;

                const distance = calculateDistance(userLat, userLon, officeLat, officeLon).toFixed(1);

                if (geoCoordsText) geoCoordsText.innerHTML = `${userLat.toFixed(6)}, ${userLon.toFixed(6)}`;
                if (geoAddressText) geoAddressText.innerHTML = `Madhu Vihar Market, Madhu Vihar, Preet Vihar Tehsil, East Delhi, Delhi, 110092, India`;

                if (geoStatusBanner) {
                    geoStatusBanner.style.display = 'flex';
                    if (distance <= 100) { 
                        geoStatusBanner.className = 'c-pi-status';
                        geoStatusBanner.style.background = '#f0fdf4';
                        if (geoStatusIcon) {
                            geoStatusIcon.className = 'fa-solid fa-circle-check c-pi-icon-green';
                            geoStatusIcon.style.color = '#22c55e';
                        }
                        if (geoStatusText) {
                            geoStatusText.innerHTML = `You are within the allowed area (${distance} meters from Main Office)`;
                            geoStatusText.style.color = '#1e293b';
                        }
                        if (takePhotoBtn) takePhotoBtn.style.display = 'flex';
                        if (clickPicBtn) {
                            clickPicBtn.textContent = 'PLEASE TAKE A PHOTO';
                            clickPicBtn.disabled = true;
                            clickPicBtn.classList.remove('active');
                        }
                    } else {
                        geoStatusBanner.className = 'c-pi-status';
                        geoStatusBanner.style.background = '#fef2f2';
                        if (geoStatusIcon) {
                            geoStatusIcon.className = 'fa-solid fa-circle-xmark c-pi-icon-green';
                            geoStatusIcon.style.color = '#ef4444';
                        }
                        if (geoStatusText) {
                            geoStatusText.innerHTML = `Outside allowed area (${distance} meters away). Cannot punch in.`;
                            geoStatusText.style.color = '#991b1b';
                        }
                        if (takePhotoBtn) takePhotoBtn.style.display = 'none';
                        if (clickPicBtn) {
                            clickPicBtn.textContent = 'OUT OF RANGE';
                            clickPicBtn.disabled = true;
                        }
                    }
                }
            }
            
        } catch (err) {
            let errorMsg = err.message;
            if (err.name === 'NotAllowedError' || err.code === err.PERMISSION_DENIED) errorMsg = "Permission denied.";
            
            const camPlaceholder = document.getElementById('cameraPlaceholder');
            if (camPlaceholder) {
                camPlaceholder.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="font-size: 2.5rem; margin-bottom: 12px; opacity: 0.8; color: #ef4444;"></i>
                                            <span style="font-size: 0.9rem; font-weight: 500; letter-spacing: 0.5px;">Access Denied</span>
                                            <span style="font-size: 0.75rem; color: #94a3b8; margin-top: 5px; text-align: center; max-width: 80%;">Please allow camera & location access in Chrome to punch in.</span>`;
            }

            if (geoStatusBanner) {
                geoStatusBanner.style.display = 'flex';
                geoStatusBanner.className = 'c-pi-status';
                geoStatusBanner.style.background = '#fef2f2';
                if (geoStatusIcon) {
                    geoStatusIcon.className = 'fa-solid fa-circle-xmark c-pi-icon-green';
                    geoStatusIcon.style.color = '#ef4444';
                }
                if (geoStatusText) {
                    geoStatusText.innerHTML = `Verification Failed: ${errorMsg}`;
                    geoStatusText.style.color = '#991b1b';
                }
            }

            if (grantBtn) {
                grantBtn.style.display = 'block';
                grantBtn.textContent = 'Retry Permissions';
            }
            if (clickPicBtn) clickPicBtn.style.display = 'none';
            localStorage.removeItem('punchInAccessGranted');
        }
    }

    // Punch In Modal Interactions
    const punchInModal = document.getElementById('punchInModal');
    const closePunchInModal = document.getElementById('closePunchInModal');
    const actualClosePunchInBtn = document.getElementById('actualClosePunchInBtn');
    const grantAccessBtn = document.getElementById('grantAccessBtn');
    const clickPicBtn = document.getElementById('clickPicBtn');
    
    function closePunchIn() {
        if (punchInModal) {
            punchInModal.classList.remove('visible');
            punchInModal.classList.remove('open');
            const video = document.getElementById('cameraPreview');
            if (video && video.srcObject) {
                video.srcObject.getTracks().forEach(track => track.stop());
                video.srcObject = null;
            }
        }
    }

    if (closePunchInModal) closePunchInModal.addEventListener('click', closePunchIn);
    if (actualClosePunchInBtn) actualClosePunchInBtn.addEventListener('click', closePunchIn);
    
    // Also close on overlay click
    if (punchInModal) {
        punchInModal.addEventListener('click', (e) => {
            if (e.target === punchInModal) closePunchIn();
        });
    }
    
    if (grantAccessBtn) {
        grantAccessBtn.addEventListener('click', requestPunchInAccess);
    }
    
    let currentFacingMode = 'user';
    const switchCameraBtn = document.getElementById('switchCameraBtn');
    if (switchCameraBtn) {
        switchCameraBtn.addEventListener('click', async () => {
             const video = document.getElementById('cameraPreview');
             if (video && video.srcObject) {
                 video.srcObject.getTracks().forEach(track => track.stop());
             }
             currentFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';
             try {
                 const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: currentFacingMode } });
                 if (video) video.srcObject = stream;
             } catch(err) {
                 console.error('Camera switch failed', err);
             }
        });
    }
    
    const takePhotoBtn = document.getElementById('takePhotoBtnClick');
    if (takePhotoBtn) {
        takePhotoBtn.addEventListener('click', () => {
            const video = document.getElementById('cameraPreview');
            const canvas = document.getElementById('cameraCanvas');
            const submitBtn = document.getElementById('clickPicBtn');
            
            if (video && canvas) {
                const context = canvas.getContext('2d');
                canvas.width = video.videoWidth || 640;
                canvas.height = video.videoHeight || 480;
                
                context.translate(canvas.width, 0);
                context.scale(-1, 1);
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                context.setTransform(1, 0, 0, 1, 0, 0);
                
                video.style.display = 'none';
                canvas.style.display = 'block';
                
                takePhotoBtn.style.display = 'none';
                if (switchCameraBtn) switchCameraBtn.style.display = 'none';
                
                if (submitBtn) {
                    submitBtn.textContent = 'PUNCH IN';
                    submitBtn.disabled = false;
                    submitBtn.classList.add('active');
                }
            }
        });
    }

    if (clickPicBtn) {
        clickPicBtn.addEventListener('click', () => {
            clickPicBtn.disabled = true;
            clickPicBtn.textContent = 'Punching in...';
            
            setTimeout(() => {
                executePunchIn();
                closePunchIn();
                showDailyTasksPopup();
            }, 1000);
        });
    }

    function showDailyTasksPopup() {
        const modal = document.getElementById('dailyTasksModal');
        const listContainer = document.getElementById('dailyTasksListModal');
        const closeBtn = document.getElementById('closeDailyTasksModal');
        const ackBtn = document.getElementById('acknowledgeTasksBtn');

        if (!modal || !listContainer) return;

        // Clear previous tasks
        listContainer.innerHTML = '';

        // Filter and display daily tasks (e.g. pending ones)
        const pendingDaily = (tasksData.daily || []).filter(t => !t.checked);

        if (pendingDaily.length === 0) {
            listContainer.innerHTML = '<div style="padding: 15px; text-align: center; color: #64748b;">No pending recurring tasks for today! Great job!</div>';
        } else {
            pendingDaily.forEach(task => {
                const badgeColor = task.badge.toLowerCase() === 'high' ? '#ef4444' : task.badge.toLowerCase() === 'med' ? '#f59e0b' : '#3b82f6';
                const badgeBg = task.badge.toLowerCase() === 'high' ? 'rgba(239, 68, 68, 0.1)' : task.badge.toLowerCase() === 'med' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(59, 130, 246, 0.1)';
                
                const html = `
                    <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 2px rgba(0,0,0,0.05); transition: transform 0.2s;">
                        <div style="display: flex; flex-direction: column; gap: 4px;">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <span style="font-weight: 600; color: #1e293b; font-size: 0.95rem;">${task.title}</span>
                                <span style="background-color: ${badgeBg}; color: ${badgeColor}; padding: 2px 8px; border-radius: 12px; font-size: 0.7rem; font-weight: 700; text-transform: uppercase;">${task.badge}</span>
                            </div>
                            <span style="color: #64748b; font-size: 0.85rem;">${task.desc}</span>
                        </div>
                        <div style="text-align: right;">
                            <span style="display: inline-flex; align-items: center; gap: 4px; color: #475569; font-weight: 600; font-size: 0.85rem; background-color: #f1f5f9; padding: 4px 8px; border-radius: 6px; border: 1px solid #e2e8f0;">
                                <i class="fa-regular fa-clock" style="color: #94a3b8;"></i> ${task.time.replace(/<[^>]*>?/gm, '').trim()}
                            </span>
                        </div>
                    </div>
                `;
                listContainer.insertAdjacentHTML('beforeend', html);
            });
        }

        modal.classList.add('visible');
        modal.classList.add('open');

        function closeModal() {
            modal.classList.remove('visible');
            modal.classList.remove('open');
        }

        if (closeBtn) closeBtn.onclick = closeModal;
        if (ackBtn) ackBtn.onclick = closeModal;
    }

    // --- Punch Out Modal Logic ---
    async function requestPunchOutAccess() {
        const statusText = document.getElementById('punchOutStatus');
        const video = document.getElementById('cameraPreviewOut');
        const grantBtn = document.getElementById('grantAccessBtnOut');
        
        const geoCoordsText = document.getElementById('geoCoordsTextOut');
        const geoAddressText = document.getElementById('geoAddressTextOut');
        const geoStatusBanner = document.getElementById('geoStatusBannerOut');
        const geoStatusIcon = document.getElementById('geoStatusIconOut');
        const geoStatusText = document.getElementById('geoStatusTextOut');
        
        if (geoStatusBanner) geoStatusBanner.style.display = 'none';
        
        if (statusText) {
            statusText.style.display = 'block';
            statusText.style.color = '#3b82f6';
            statusText.textContent = 'Requesting camera and location...';
        }
        if (grantBtn) grantBtn.style.display = 'none';
        
        try {
            const locationPromise = new Promise((resolve, reject) => {
                if (!navigator.geolocation) reject(new Error("Geolocation not supported."));
                else navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
            });
            const cameraPromise = navigator.mediaDevices && navigator.mediaDevices.getUserMedia 
                ? navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } })
                : Promise.reject(new Error("Camera API not supported."));

            // Display camera immediately so UI feels snappier
            const stream = await cameraPromise;
            if (video) {
                video.srcObject = stream;
                video.style.display = 'block';
            }
            localStorage.setItem('punchInAccessGranted', 'true');

            // Wait for location in the background
            const position = await locationPromise;
            
            if (statusText) statusText.style.display = 'none';
            
            if (position && position.coords) {
                const userLat = position.coords.latitude;
                const userLon = position.coords.longitude;
                const officeLat = 28.636937;
                const officeLon = 77.302613;
                const distance = calculateDistance(userLat, userLon, officeLat, officeLon).toFixed(1);

                if (geoCoordsText) geoCoordsText.innerHTML = `Coordinates: ${userLat.toFixed(6)}, ${userLon.toFixed(6)}`;
                if (geoAddressText) geoAddressText.innerHTML = `Address: Madhu Vihar Market, Madhu Vihar, Preet Vihar Tehsil, East Delhi, Delhi, 110092, India`;

                if (geoStatusBanner) {
                    geoStatusBanner.style.display = 'flex';
                    const capturePicBtnOut = document.getElementById('capturePicBtnOut');
                    const retakeWrapperOut = document.getElementById('retakeWrapperOut');
                    const submitBtn = document.getElementById('submitPunchOutBtn');
                    
                    if (distance <= 100) {
                        geoStatusBanner.style.background = '#f0fdf4';
                        if (geoStatusIcon) { geoStatusIcon.className = 'fa-solid fa-circle-check po-loc-icon green'; }
                        if (geoStatusText) {
                            geoStatusText.innerHTML = `<strong>You are within the allowed area</strong> (${distance} meters from Main Office)`;
                            geoStatusText.style.color = '#166534';
                        }
                        if (capturePicBtnOut) capturePicBtnOut.style.display = 'flex';
                        if (retakeWrapperOut) retakeWrapperOut.style.display = 'none';
                        if (submitBtn) {
                            submitBtn.style.display = 'block';
                            checkPunchOutValidity(); // verify state initially
                        }
                    } else {
                        geoStatusBanner.style.background = '#fef2f2';
                        if (geoStatusIcon) { geoStatusIcon.className = 'fa-solid fa-circle-xmark po-loc-icon red'; }
                        if (geoStatusText) {
                            geoStatusText.innerHTML = `<strong>Outside allowed area</strong> (${distance} meters away).`;
                            geoStatusText.style.color = '#991b1b';
                        }
                        if (capturePicBtnOut) capturePicBtnOut.style.display = 'none';
                        if (retakeWrapperOut) retakeWrapperOut.style.display = 'none';
                        if (submitBtn) submitBtn.style.display = 'none';
                    }
                }
            }
        } catch (err) {
            let errorMsg = err.message;
            if (err.code === err.PERMISSION_DENIED) errorMsg = "Permission denied.";
            if (statusText) {
                statusText.style.color = '#dc2626';
                statusText.textContent = 'Access failed: ' + errorMsg + ' Please allow permissions.';
            }
            if (grantBtn) {
                grantBtn.style.display = 'flex';
                grantBtn.textContent = 'Try Again';
            }
            localStorage.removeItem('punchInAccessGranted');
        }
    }

    const punchOutModal = document.getElementById('punchOutModal');
    const closePunchOutModal = document.getElementById('closePunchOutModal');
    const grantAccessBtnOut = document.getElementById('grantAccessBtnOut');
    
    function closePunchOut() {
        if (punchOutModal) {
            punchOutModal.classList.remove('visible');
            punchOutModal.classList.remove('open');
            const video = document.getElementById('cameraPreviewOut');
            if (video && video.srcObject) {
                video.srcObject.getTracks().forEach(track => track.stop());
                video.srcObject = null;
            }
        }
    }

    if (closePunchOutModal) closePunchOutModal.addEventListener('click', closePunchOut);
    if (punchOutModal) punchOutModal.addEventListener('click', (e) => { if (e.target === punchOutModal) closePunchOut(); });
    if (grantAccessBtnOut) grantAccessBtnOut.addEventListener('click', requestPunchOutAccess);

    const retakePicBtnOut = document.getElementById('retakePicBtnOut');
    if (retakePicBtnOut) {
        retakePicBtnOut.addEventListener('click', () => {
             const canvas = document.getElementById('cameraCanvasOut');
             if (canvas) canvas.style.display = 'none';
             requestPunchOutAccess();
        });
    }
    
    const capturePicBtnOut = document.getElementById('capturePicBtnOut');
    if (capturePicBtnOut) {
        capturePicBtnOut.addEventListener('click', () => {
            const video = document.getElementById('cameraPreviewOut');
            const canvas = document.getElementById('cameraCanvasOut');
            const retakeWrapperOut = document.getElementById('retakeWrapperOut');
            const statusText = document.getElementById('punchOutStatus');
            
            if (video && canvas) {
                const context = canvas.getContext('2d');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.translate(canvas.width, 0);
                context.scale(-1, 1);
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                context.setTransform(1, 0, 0, 1, 0, 0);
                
                video.style.display = 'none';
                canvas.style.display = 'block';
                
                capturePicBtnOut.style.display = 'none';
                if (retakeWrapperOut) retakeWrapperOut.style.display = 'flex';
                
                if (statusText) {
                    statusText.style.color = '#16a34a';
                    statusText.textContent = 'Picture captured! Ready to punch out.';
                    statusText.style.display = 'block';
                }
            }
        });
    }

    const punchOutSummary = document.getElementById('punchOutSummary');
    const submitPunchOutBtn = document.getElementById('submitPunchOutBtn');
    const wordCountSpan = document.getElementById('wordCount');

    function checkPunchOutValidity() {
        if (!punchOutSummary || !submitPunchOutBtn) return;
        
        let minWords = 20;
        let text = punchOutSummary.value.trim();
        let words = text.split(/\s+/).filter(word => word.match(/[a-zA-Z0-9]/));
        let count = text === '' ? 0 : words.length;
        
        if (wordCountSpan) wordCountSpan.textContent = count;
        
        if (count >= minWords) {
            submitPunchOutBtn.disabled = false;
        } else {
            submitPunchOutBtn.disabled = true;
        }
    }

    if (punchOutSummary) {
        punchOutSummary.addEventListener('input', checkPunchOutValidity);
    }

    if (submitPunchOutBtn) {
        submitPunchOutBtn.addEventListener('click', () => {
            const statusText = document.getElementById('punchOutStatus');
            if (statusText) {
                 statusText.style.color = '#3b82f6';
                 statusText.textContent = 'Punching out...';
                 statusText.style.display = 'block';
            }
            submitPunchOutBtn.disabled = true;
            
            setTimeout(() => {
                executePunchOut();
                closePunchOut();
            }, 1000);
        });
    }

    // Profile Dropdown Logic
    const profileAvatarBtn = document.getElementById('profileAvatarBtn');
    const profileDropdownMenu = document.getElementById('profileDropdownMenu');
    const profileDropdownContainer = document.getElementById('profileDropdownContainer');

    if (profileAvatarBtn && profileDropdownMenu) {
        profileAvatarBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent closing immediately when clicking the avatar
            profileDropdownMenu.classList.toggle('active');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (profileDropdownContainer && !profileDropdownContainer.contains(e.target)) {
                profileDropdownMenu.classList.remove('active');
            }
        });
        
        // Prevent closing when clicking inside the dropdown menu itself
        profileDropdownMenu.addEventListener('click', (e) => {
             e.stopPropagation();
        });
    }

    // --- Task List Table Interactions (Search, Filter, Sort) ---
    const taskSearchInput = document.getElementById('taskSearchInput');
    const taskFilterBtn = document.getElementById('taskFilterBtn');
    const filterDropdown = document.getElementById('filterDropdown');
    const filterOptions = document.querySelectorAll('.filter-option');
    const taskSortBtn = document.getElementById('taskSortBtn');
    const sortDropdown = document.getElementById('sortDropdown');
    const sortOptions = document.querySelectorAll('.sort-option');
    const taskListTableBody = document.getElementById('taskListTableBody');

    if (taskListTableBody) {
        let currentStatusFilter = 'All';
        let customSearchTerm = '';
        
        function updateTableDisplay() {
            const rows = taskListTableBody.querySelectorAll('.task-list-row');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                const statusCell = row.cells[4].textContent.trim();
                
                const matchesSearch = text.includes(customSearchTerm);
                const matchesFilter = currentStatusFilter === 'All' || statusCell === currentStatusFilter;
                
                row.style.display = (matchesSearch && matchesFilter) ? '' : 'none';
            });
        }

        if (taskSearchInput) {
            taskSearchInput.addEventListener('input', (e) => {
                customSearchTerm = e.target.value.toLowerCase();
                updateTableDisplay();
            });
        }

        if (taskFilterBtn && filterDropdown) {
            taskFilterBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                filterDropdown.style.display = filterDropdown.style.display === 'none' ? 'block' : 'none';
                if(sortDropdown) sortDropdown.style.display = 'none'; // Close other
            });

            filterOptions.forEach(opt => {
                opt.addEventListener('click', (e) => {
                    const targetOption = e.currentTarget;
                    currentStatusFilter = targetOption.getAttribute('data-status');
                    updateTableDisplay();
                    
                    // Update checkmarks
                    filterOptions.forEach(o => {
                        o.classList.remove('tl-option-active');
                        const check = o.querySelector('.tl-checkmark');
                        if (check) check.style.display = 'none';
                    });
                    
                    targetOption.classList.add('tl-option-active');
                    const activeCheck = targetOption.querySelector('.tl-checkmark');
                    if (activeCheck) activeCheck.style.display = 'inline-block';
                    
                    setTimeout(() => {
                        filterDropdown.style.display = 'none';
                    }, 150);
                });
                
                // Add hover effect
                opt.addEventListener('mouseenter', () => {
                    opt.style.background = '#f8fafc';
                });
                opt.addEventListener('mouseleave', () => {
                    opt.style.background = 'transparent';
                });
            });
        }

        if (taskSortBtn && sortDropdown) {
            taskSortBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                sortDropdown.style.display = sortDropdown.style.display === 'none' ? 'block' : 'none';
                if(filterDropdown) filterDropdown.style.display = 'none'; // Close other
            });

            sortOptions.forEach(opt => {
                opt.addEventListener('click', (e) => {
                    const sortKey = e.target.getAttribute('data-sort');
                    sortDropdown.style.display = 'none';
                    
                    const rows = Array.from(taskListTableBody.querySelectorAll('.task-list-row'));
                    rows.sort((a, b) => {
                        if (sortKey === 'Priority') {
                            const pA = a.cells[1].textContent.trim();
                            const pB = b.cells[1].textContent.trim();
                            const pVals = { 'High': 3, 'Medium': 2, 'Low': 1 };
                            return (pVals[pB] || 0) - (pVals[pA] || 0); // descending
                        } else if (sortKey === 'DueDate') {
                            const dA = new Date(a.cells[2].textContent.trim());
                            const dB = new Date(b.cells[2].textContent.trim());
                            return dA - dB; // ascending
                        } else if (sortKey === 'Status') {
                            const sA = a.cells[4].textContent.trim();
                            const sB = b.cells[4].textContent.trim();
                            return sA.localeCompare(sB); // alphanumeric
                        }
                        return 0;
                    });
                    
                    rows.forEach(row => taskListTableBody.appendChild(row));
                });
            });
        }

        document.addEventListener('click', (e) => {
            if (filterDropdown && !taskFilterBtn.contains(e.target)) filterDropdown.style.display = 'none';
            if (sortDropdown && !taskSortBtn.contains(e.target)) sortDropdown.style.display = 'none';
        });
    }

    // --- Dynamic Schedule Timeline Logic ---
    const scheduleScrollWrapper = document.getElementById('scheduleScrollWrapper');
    const timelineHeaders = document.getElementById('timelineHeaders');
    const timelineGrid = document.getElementById('timelineGrid');
    const timelineEvents = document.getElementById('timelineEvents');
    const currentTimeIndicator = document.getElementById('currentTimeIndicator');
    const scrollScheduleLeft = document.getElementById('scrollScheduleLeft');
    const scrollScheduleRight = document.getElementById('scrollScheduleRight');

    if (scheduleScrollWrapper && timelineHeaders && timelineGrid && timelineEvents) {
        // Timeline config spans from 12:00 AM to 12:00 AM (24 hours)
        const startHour = 0; 
        const endHour = 24;
        const totalHours = endHour - startHour;
        
        // Mock Tasks Data (with specific start times and durations)
        const scheduleTasks = [
            { id: 1, title: "Finalize Presentation Slides", start: "07:00", duration: 90, type: "purple", lane: 0, priority: "High", deadline: "Today, 10:00 AM", assignee: "Sarah Williams" },
            { id: 2, title: "Respond to Client Emails", start: "07:20", duration: 60, type: "gray", lane: 1, priority: "Medium", deadline: "Today, 12:00 PM", assignee: "Alex Johnson" },
            { id: 3, title: "Update Social Media Profiles", start: "09:00", duration: 120, type: "yellow", lane: 2, priority: "Low", deadline: "Tomorrow, 5:00 PM", assignee: "Mike Davis" },
            { id: 4, title: "Conduct Team Meeting", start: "11:00", duration: 60, type: "purple", lane: 0, priority: "High", deadline: "Today, 11:00 AM", assignee: "Team" },
            { id: 5, title: "Complete Daily Report", start: "12:10", duration: 45, type: "blue", lane: 1, priority: "Medium", deadline: "Today, 6:00 PM", assignee: "David Miller" },
            { id: 6, title: "Lunch Break", start: "13:30", duration: 30, type: "gray", lane: 2, priority: "Low", deadline: "Today, 2:00 PM", assignee: "You" },
            { id: 7, title: "Project Alpha Sync", start: "16:00", duration: 45, type: "yellow", lane: 0, priority: "High", deadline: "Today, 5:00 PM", assignee: "Anna Tailor" }
        ];

        const colors = {
            purple: { bg: '#f4f4f4', border: '#e5e5e5', text: '#000', badgeBg: '#000', badgeText: '#fff', accent: '#a855f7' },
            yellow: { bg: '#f4f4f4', border: '#e5e5e5', text: '#000', badgeBg: '#000', badgeText: '#fff', accent: '#f59e0b' },
            gray:   { bg: '#f4f4f4', border: '#e5e5e5', text: '#000', badgeBg: '#000', badgeText: '#fff', accent: '#64748b' },
            blue:   { bg: '#f4f4f4', border: '#e5e5e5', text: '#000', badgeBg: '#000', badgeText: '#fff', accent: '#3b82f6' }
        };

        function formatHour(hour) {
            const h = hour % 12 || 12;
            const ampm = (hour < 12 || hour === 24) ? 'AM' : 'PM';
            return `${h < 10 ? '0'+h : h}:00 ${ampm}`;
        }
        
        function formatTimeMin(timeStr) {
            const [hStr, mStr] = timeStr.split(':');
            const hour = parseInt(hStr);
            const h = hour % 12 || 12;
            const ampm = (hour < 12 || hour === 24) ? 'AM' : 'PM';
            return `${h < 10 ? '0'+h : h}:${mStr} ${ampm}`;
        }
        
        function timeToPercent(timeStr) {
            const [h, m] = timeStr.split(':').map(Number);
            const totalMinutes = (h - startHour) * 60 + m;
            return (totalMinutes / (totalHours * 60)) * 100;
        }

        function renderTimeline() {
            timelineHeaders.innerHTML = '';
            timelineGrid.innerHTML = '';
            timelineEvents.innerHTML = '';

            // Render Headers & Grid Lines
            for (let i = 0; i <= totalHours; i++) {
                const hour = startHour + i;
                const percent = (i / totalHours) * 100;

                // Header
                const headerSpan = document.createElement('span');
                headerSpan.style.position = 'absolute';
                headerSpan.style.left = `calc(${percent}% - 22px)`; // Center text approx
                headerSpan.style.whiteSpace = 'nowrap';
                headerSpan.style.color = '#aaa';
                headerSpan.style.fontSize = '0.8rem';
                headerSpan.style.fontWeight = '500';
                headerSpan.textContent = formatHour(hour);
                timelineHeaders.appendChild(headerSpan);

                // Grid line
                const gridLine = document.createElement('div');
                gridLine.style.position = 'absolute';
                gridLine.style.left = `${percent}%`;
                gridLine.style.top = '0';
                gridLine.style.bottom = '0';
                gridLine.style.width = '1px';
                gridLine.style.background = '#f0f0f0';
                timelineGrid.appendChild(gridLine);
            }

            // Render Events
            scheduleTasks.forEach(task => {
                const percentLeft = timeToPercent(task.start);
                const percentWidth = (task.duration / (totalHours * 60)) * 100;
                const topVal = task.lane * 3.5; // spaced vertically by lane

                const theme = colors[task.type] || colors.gray;
                const formattedTime = formatTimeMin(task.start);

                const eventCard = document.createElement('div');
                eventCard.style.position = 'absolute';
                eventCard.style.left = `${percentLeft}%`;
                eventCard.style.width = `calc(${percentWidth}% - 10px)`;
                eventCard.style.minWidth = 'max-content';
                eventCard.style.paddingRight = '1rem';
                eventCard.style.top = `${topVal}rem`;
                eventCard.style.background = theme.bg;
                eventCard.style.boxShadow = `0 2px 5px rgba(0,0,0,0.05), inset 0 0 0 1px ${theme.border}`;
                eventCard.style.padding = '0.5rem';
                eventCard.style.borderRadius = '0.5rem';
                eventCard.style.fontSize = '0.8rem';
                eventCard.style.fontWeight = '600';
                eventCard.style.display = 'flex';
                eventCard.style.alignItems = 'center';
                eventCard.style.gap = '0.5rem';
                eventCard.style.overflow = 'hidden';
                eventCard.style.whiteSpace = 'nowrap';
                eventCard.style.cursor = 'pointer';
                eventCard.title = `${formattedTime} - ${task.title}`;

                let badgeInlineStyle = `background: ${theme.badgeBg}; color: ${theme.badgeText}; padding: 0.2rem 0.4rem; border-radius: 0.25rem; flex-shrink: 0;`;
                if(task.type === 'purple' && theme.badgeBg === '#fff' && task.title === 'Conduct Team Meeting') {
                     badgeInlineStyle = `background: #e9d5ff; color: #000; padding: 0.2rem 0.4rem; border-radius: 0.25rem; flex-shrink: 0;`;
                }

                eventCard.innerHTML = `
                    <span style="${badgeInlineStyle}">${formattedTime}</span>
                    <div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${theme.accent}; flex-shrink: 0;" title="Task Category / Manager"></div>
                    <span style="overflow: hidden; text-overflow: ellipsis; flex-grow: 1; color: ${theme.text};">${task.title}</span>
                `;

                // Set click event to open details popup
                eventCard.addEventListener('click', () => {
                    const modal = document.getElementById('scheduleModal');
                    const titleEl = document.getElementById('scheduleModalTitle');
                    const taskNameEl = document.getElementById('scheduleModalTaskName');
                    const timeEl = document.getElementById('scheduleModalTime');
                    const durationEl = document.getElementById('scheduleModalDuration');
                    const assigneeEl = document.getElementById('scheduleModalAssignee');
                    const priorityEl = document.getElementById('scheduleModalPriority');
                    const deadlineEl = document.getElementById('scheduleModalDeadline');
                    
                    if (modal && titleEl && timeEl && durationEl) {
                        titleEl.textContent = 'Task Details'; // Revert to static header
                        if (taskNameEl) taskNameEl.textContent = task.title; // Bind actual task name
                        timeEl.textContent = formattedTime;
                        durationEl.textContent = task.duration + ' Minutes';
                        
                        if (assigneeEl) {
                            assigneeEl.innerHTML = `<span style="display:flex; align-items:center; gap:0.5rem;"><img src="https://ui-avatars.com/api/?name=${encodeURIComponent(task.assignee || 'Unassigned')}&background=random&color=fff&rounded=true&size=32" style="width:24px; height:24px; border-radius:50%;">${task.assignee || 'Unassigned'}</span>`;
                        }
                        
                        if (priorityEl) {
                            const badgeColor = (task.priority || "Normal").toLowerCase() === 'high' ? '#ef4444' :
                                               (task.priority || "Normal").toLowerCase() === 'medium' ? '#f59e0b' :
                                               '#10b981';
                            const badgeBg = (task.priority || "Normal").toLowerCase() === 'high' ? '#fef2f2' :
                                               (task.priority || "Normal").toLowerCase() === 'medium' ? '#fffbeb' :
                                               '#ecfdf5';
                            priorityEl.innerHTML = `<span style="background:${badgeBg}; color:${badgeColor}; border: 1px solid ${badgeColor}30; padding:4px 10px; border-radius:6px; font-size:0.85rem; display:inline-block;">${task.priority || 'Normal'}</span>`;
                        }
                        
                        if (deadlineEl) {
                            deadlineEl.innerHTML = `<span>${task.deadline || 'No Deadline'}</span>`;
                        }
                        
                        modal.classList.add('visible', 'open');
                    }
                });

                timelineEvents.appendChild(eventCard);
            });
        }

        function updateCurrentTime() {
            const now = new Date();
            const h = now.getHours();
            const m = now.getMinutes();

            if (h >= startHour && h <= endHour) {
                const percent = timeToPercent(`${h}:${m}`);
                currentTimeIndicator.style.display = 'block';
                currentTimeIndicator.style.left = `${percent}%`;

                const headers = timelineHeaders.querySelectorAll('span');
                const currentIndex = h - startHour;
                headers.forEach((span, idx) => {
                    if (idx === currentIndex) {
                        span.style.color = '#ef4444';
                        span.style.fontWeight = '700';
                    } else {
                        span.style.color = '#aaa';
                        span.style.fontWeight = '500';
                    }
                });
            } else {
                currentTimeIndicator.style.display = 'none';
            }
        }

        renderTimeline();
        updateCurrentTime();
        
        // Auto scroll to current time position on load
        setTimeout(() => {
            const now = new Date();
            let h = now.getHours();
            if(h < startHour) h = startHour;
            if(h > endHour) h = endHour;
            
            const positionPercent = timeToPercent(`${h}:00`);
            const scrollWidth = scheduleScrollWrapper.scrollWidth;
            const viewWidth = scheduleScrollWrapper.clientWidth;
            
            let scrollPos = (scrollWidth * (positionPercent / 100)) - (viewWidth / 2);
            scheduleScrollWrapper.scrollTo({ left: scrollPos, behavior: 'smooth' });
        }, 300);

        setInterval(updateCurrentTime, 60000);

        if (scrollScheduleLeft) {
            scrollScheduleLeft.addEventListener('click', () => {
                scheduleScrollWrapper.scrollBy({ left: -300, behavior: 'smooth' });
            });
        }
        if (scrollScheduleRight) {
            scrollScheduleRight.addEventListener('click', () => {
                scheduleScrollWrapper.scrollBy({ left: 300, behavior: 'smooth' });
            });
        }

        const scheduleModal = document.getElementById('scheduleModal');
        const closeScheduleModal = document.getElementById('closeScheduleModal');
        if (scheduleModal) {
            if (closeScheduleModal) {
                closeScheduleModal.addEventListener('click', () => {
                    scheduleModal.classList.remove('visible', 'open');
                });
            }
            scheduleModal.addEventListener('click', (e) => {
                if (e.target === scheduleModal) {
                    scheduleModal.classList.remove('visible', 'open');
                }
            });
        }
    }

    // --- Dynamic Team Schedule Logic (with Zoom) ---
    const teamScheduleScrollWrapper = document.getElementById('teamScheduleScrollWrapper');
    const teamTimelineHeaders = document.getElementById('teamTimelineHeaders');
    const teamTimelineGrid = document.getElementById('teamTimelineGrid');
    const teamTimelineEvents = document.getElementById('teamTimelineEvents');
    const teamCurrentTimeIndicator = document.getElementById('teamCurrentTimeIndicator');
    const teamZoomInBtn = document.getElementById('teamZoomInBtn');
    const teamZoomOutBtn = document.getElementById('teamZoomOutBtn');
    const teamZoomLevelText = document.getElementById('teamZoomLevelText');
    const teamScrollLeft = document.getElementById('teamScrollScheduleLeft');
    const teamScrollRight = document.getElementById('teamScrollScheduleRight');

    if (teamScheduleScrollWrapper && teamTimelineHeaders && teamTimelineGrid && teamTimelineEvents) {
        let zoomLevels = ['day', 'week', 'year'];
        let currentZoomIndex = 0; // Starts at 'day'

        const teamMembers = [
            { id: 1, name: "Dhruv", lane: 0, avatar: "https://ui-avatars.com/api/?name=Dhruv&background=3b82f6&color=fff&rounded=true&size=32", color: "#3b82f6" },
            { id: 2, name: "Nikhil", lane: 1, avatar: "https://ui-avatars.com/api/?name=Nikhil&background=ef4444&color=fff&rounded=true&size=32", color: "#ef4444" },
            { id: 3, name: "Aditya", lane: 2, avatar: "https://ui-avatars.com/api/?name=Aditya&background=10b981&color=fff&rounded=true&size=32", color: "#10b981" },
            { id: 4, name: "Priya", lane: 3, avatar: "https://ui-avatars.com/api/?name=Priya&background=f59e0b&color=fff&rounded=true&size=32", color: "#f59e0b" },
            { id: 5, name: "Priti", lane: 4, avatar: "https://ui-avatars.com/api/?name=Priti&background=8b5cf6&color=fff&rounded=true&size=32", color: "#8b5cf6" },
            { id: 6, name: "Neha", lane: 5, avatar: "https://ui-avatars.com/api/?name=Neha&background=ec4899&color=fff&rounded=true&size=32", color: "#ec4899" }
        ];

        // We define tasks with properties generic enough for Day/Week/Year scaling
        const teamTasks = [
            // task properties: startHour (0-24), durationMin, startDay (0-6), durationDays, startMonth (0-11), durationMonths
            { id: 101, title: "Product Launch", type: "purple", lane: 0, startHour: 9, durationMin: 180, startDay: 1, durationDays: 3, startMonth: 9, durationMonths: 1, assignees: [1, 2, 3] },
            { id: 102, title: "Client Demo", type: "yellow", lane: 1, startHour: 13, durationMin: 120, startDay: 2, durationDays: 1, startMonth: 9, durationMonths: 1, assignees: [4] },
            { id: 103, title: "App Redesign", type: "blue", lane: 2, startHour: 10, durationMin: 240, startDay: 0, durationDays: 5, startMonth: 8, durationMonths: 3, assignees: [1, 5, 6] },
            { id: 104, title: "Annual Review", type: "gray", lane: 3, startHour: 15, durationMin: 60, startDay: 4, durationDays: 1, startMonth: 11, durationMonths: 1, assignees: [2, 4] },
            { id: 105, title: "Q4 Planning", type: "purple", lane: 4, startHour: 14, durationMin: 120, startDay: 3, durationDays: 2, startMonth: 9, durationMonths: 2, assignees: [1, 3, 4, 6] },
            { id: 106, title: "Leave", type: "gray", lane: 5, startHour: 9, durationMin: 480, startDay: 4, durationDays: 2, startMonth: 10, durationMonths: 0.5, assignees: [2] },
        ];

        const colors = {
            purple: { bg: '#f4f4f4', border: '#e5e5e5', text: '#000', badgeBg: '#000', badgeText: '#fff', accent: '#a855f7' },
            yellow: { bg: '#f4f4f4', border: '#e5e5e5', text: '#000', badgeBg: '#000', badgeText: '#fff', accent: '#f59e0b' },
            gray:   { bg: '#f4f4f4', border: '#e5e5e5', text: '#000', badgeBg: '#000', badgeText: '#fff', accent: '#64748b' },
            blue:   { bg: '#f4f4f4', border: '#e5e5e5', text: '#000', badgeBg: '#000', badgeText: '#fff', accent: '#3b82f6' }
        };

        function formatHour(hour) {
            const h = hour % 12 || 12;
            const ampm = (hour < 12 || hour === 24) ? 'AM' : 'PM';
            return `${h < 10 ? '0'+h : h}:00 ${ampm}`;
        }

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        function renderTeamTimeline() {
            teamTimelineHeaders.innerHTML = '';
            teamTimelineGrid.innerHTML = '';
            teamTimelineEvents.innerHTML = '';
            teamCurrentTimeIndicator.style.display = 'none';

            let mode = zoomLevels[currentZoomIndex];
            
            // Re-adjust container width based on mode to simulate zooming
            if (mode === 'day') {
                document.querySelector('#teamScheduleScrollWrapper .schedule-timeline-container').style.minWidth = '2160px';
            } else if (mode === 'week') {
                document.querySelector('#teamScheduleScrollWrapper .schedule-timeline-container').style.minWidth = '1200px';
            } else if (mode === 'year') {
                document.querySelector('#teamScheduleScrollWrapper .schedule-timeline-container').style.minWidth = '1400px';
            }

            let segments = 24;
            if (mode === 'week') segments = 7;
            if (mode === 'year') segments = 12;

            // Render Headers & Grid
            for (let i = 0; i < segments; i++) {
                const percent = (i / segments) * 100;

                const headerSpan = document.createElement('span');
                headerSpan.style.position = 'absolute';
                headerSpan.style.left = `calc(${percent}% + 10px)`; 
                headerSpan.style.whiteSpace = 'nowrap';
                headerSpan.style.color = '#aaa';
                headerSpan.style.fontSize = '0.8rem';
                headerSpan.style.fontWeight = '500';

                if (mode === 'day') {
                    headerSpan.textContent = formatHour(i);
                    headerSpan.style.left = `calc(${percent}% - 22px)`;
                } else if (mode === 'week') {
                    headerSpan.textContent = days[i];
                } else if (mode === 'year') {
                    headerSpan.textContent = months[i];
                }

                teamTimelineHeaders.appendChild(headerSpan);

                const gridLine = document.createElement('div');
                gridLine.style.position = 'absolute';
                gridLine.style.left = `${percent}%`;
                gridLine.style.top = '0';
                gridLine.style.bottom = '0';
                gridLine.style.width = '1px';
                gridLine.style.background = '#f0f0f0';
                teamTimelineGrid.appendChild(gridLine);
            }
            if(mode === 'day') {
                const headerSpan = document.createElement('span');
                headerSpan.style.position = 'absolute';
                headerSpan.style.left = `calc(100% - 22px)`; 
                headerSpan.style.whiteSpace = 'nowrap';
                headerSpan.style.color = '#aaa';
                headerSpan.style.fontSize = '0.8rem';
                headerSpan.style.fontWeight = '500';
                headerSpan.textContent = formatHour(24);
                teamTimelineHeaders.appendChild(headerSpan);
                const gridLine = document.createElement('div');
                gridLine.style.position = 'absolute';
                gridLine.style.left = `100%`;
                gridLine.style.top = '0';
                gridLine.style.bottom = '0';
                gridLine.style.width = '1px';
                gridLine.style.background = '#f0f0f0';
                teamTimelineGrid.appendChild(gridLine);
            }

            // Render Events
            // Add padding so events dont overlap avatars
            const eventLeftPadding = 0; // px since hierarchy is in separate fixed 30% area
            const containerWidth = document.querySelector('#teamScheduleScrollWrapper .schedule-timeline-container').clientWidth;
            const usableWidth = containerWidth - eventLeftPadding;
            
            teamTasks.forEach(task => {
                const theme = colors[task.type] || colors.gray;
                const topVal = task.lane * 3.5 + 2.3; 

                let percentLeft = 0;
                let percentWidth = 0;
                let displayLabel = task.title;
                let timeBadgeHTML = '';

                if (mode === 'day') {
                    percentLeft = (task.startHour / 24) * 100;
                    percentWidth = ((task.durationMin / 60) / 24) * 100;
                    
                    const h1 = task.startHour % 12 || 12;
                    const ampm1 = task.startHour < 12 || task.startHour === 24 ? 'AM' : 'PM';
                    const startTimeStr = `${h1 < 10 ? '0'+h1 : h1}:00 ${ampm1}`;
                    
                    timeBadgeHTML = `<span style="background: ${theme.badgeBg}; color: ${theme.badgeText}; padding: 0.2rem 0.4rem; border-radius: 0.25rem; flex-shrink: 0;">${startTimeStr}</span>`;
                } else if (mode === 'week') {
                    percentLeft = (task.startDay / 7) * 100;
                    percentWidth = (task.durationDays / 7) * 100;
                } else if (mode === 'year') {
                    percentLeft = (task.startMonth / 12) * 100;
                    percentWidth = (task.durationMonths / 12) * 100;
                }

                // convert percent back to pixel to apply padding
                let leftPx = eventLeftPadding + (usableWidth * (percentLeft / 100));
                let widthPx = usableWidth * (percentWidth / 100);

                const eventCard = document.createElement('div');
                eventCard.style.position = 'absolute';
                eventCard.style.left = `${leftPx}px`;
                eventCard.style.width = `calc(${widthPx}px - 10px)`;
                eventCard.style.minWidth = 'max-content';
                eventCard.style.paddingRight = '1rem';
                eventCard.style.top = `${topVal}rem`;
                eventCard.style.background = theme.bg;
                eventCard.style.boxShadow = `0 2px 5px rgba(0,0,0,0.05), inset 0 0 0 1px ${theme.border}`;
                eventCard.style.padding = '0.4rem 0.5rem';
                eventCard.style.borderRadius = '0.5rem';
                eventCard.style.fontSize = '0.75rem';
                eventCard.style.fontWeight = '600';
                eventCard.style.display = 'flex';
                eventCard.style.alignItems = 'center';
                eventCard.style.gap = '0.5rem';
                eventCard.style.overflow = 'hidden';
                eventCard.style.whiteSpace = 'nowrap';
                eventCard.style.color = theme.text;
                eventCard.title = displayLabel;
                
                let assigneeDots = '';
                if(task.assignees) {
                    assigneeDots = '<div style="display:flex; gap:2px; margin-left: 0.5rem;">';
                    task.assignees.forEach(memberId => {
                        const member = teamMembers.find(m => m.id === memberId);
                        if(member) {
                            assigneeDots += `<div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${member.color}; border: 1px solid #fff;" title="${member.name}"></div>`;
                        }
                    });
                    assigneeDots += '</div>';
                }

                eventCard.innerHTML = `
                    ${timeBadgeHTML}
                    <div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${theme.accent}; flex-shrink: 0;" title="Task Category / Manager"></div>
                    <span style="overflow: hidden; text-overflow: ellipsis; flex-grow: 1;">${displayLabel}</span>
                    ${assigneeDots}
                `;

                teamTimelineEvents.appendChild(eventCard);
            });
            
            if (mode === 'day') {
                const now = new Date();
                const h = now.getHours();
                const m = now.getMinutes();
                const percent = ((h * 60 + m) / (24 * 60)) * 100;
                teamCurrentTimeIndicator.style.display = 'block';
                teamCurrentTimeIndicator.style.left = `${percent}%`;
            }
        }

        const legendContainer = document.getElementById('teamScheduleLegendContainer');
        if(legendContainer) {
            legendContainer.innerHTML = '';
            const legendFlex = document.createElement('div');
            legendFlex.style.display = 'flex';
            legendFlex.style.gap = '1rem';
            legendFlex.style.alignItems = 'center';
            legendFlex.style.justifyContent = 'center';
            legendFlex.style.flexWrap = 'wrap';
            
            teamMembers.forEach(member => {
                const item = document.createElement('div');
                item.style.display = 'flex';
                item.style.alignItems = 'center';
                item.style.gap = '0.5rem';
                item.innerHTML = `<div style="width: 12px; height: 12px; border-radius: 50%; background-color: ${member.color};"></div><span style="font-size: 0.8rem; color: #555; font-weight: 500;">${member.name}</span>`;
                legendFlex.appendChild(item);
            });
            legendContainer.appendChild(legendFlex);
        }

        renderTeamTimeline();
        
        teamZoomOutBtn.addEventListener('click', () => {
            if (currentZoomIndex < zoomLevels.length - 1) {
                currentZoomIndex++;
                teamZoomLevelText.textContent = zoomLevels[currentZoomIndex].charAt(0).toUpperCase() + zoomLevels[currentZoomIndex].slice(1);
                renderTeamTimeline();
            }
        });

        teamZoomInBtn.addEventListener('click', () => {
            if (currentZoomIndex > 0) {
                currentZoomIndex--;
                teamZoomLevelText.textContent = zoomLevels[currentZoomIndex].charAt(0).toUpperCase() + zoomLevels[currentZoomIndex].slice(1);
                renderTeamTimeline();
            }
        });

        if (teamScrollLeft) {
            teamScrollLeft.addEventListener('click', () => {
                teamScheduleScrollWrapper.scrollBy({ left: -300, behavior: 'smooth' });
            });
        }
        if (teamScrollRight) {
            teamScrollRight.addEventListener('click', () => {
                teamScheduleScrollWrapper.scrollBy({ left: 300, behavior: 'smooth' });
            });
        }
    }

    // =====================================================
    // EDIT ASSIGNED TASK — Modal Logic
    // =====================================================
    (function () {
        const editModal     = document.getElementById('editTaskModal');
        const closeEditBtn  = document.getElementById('closeEditTaskModal');
        const cancelEditBtn = document.getElementById('cancelEditTask');
        const saveEditBtn   = document.getElementById('saveEditTask');

        const fName     = document.getElementById('editTaskName');
        const fPriority = document.getElementById('editTaskPriority');
        const fDescription = document.getElementById('editTaskDescription');
        const fDate     = document.getElementById('editTaskDate');
        const fTime     = document.getElementById('editTaskTime');
        const fCBs      = function() { return document.querySelectorAll('.edit-employee-cb'); };

        var activeRow = null;

        function convertTo24Hr(timeStr) {
            if (!timeStr) return '';
            var match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
            if (!match) return '';
            var h = parseInt(match[1], 10), m = match[2], period = match[3];
            if (period.toUpperCase() === 'PM' && h !== 12) h += 12;
            if (period.toUpperCase() === 'AM' && h === 12) h = 0;
            return String(h).padStart(2,'0') + ':' + m;
        }

        function convertTo12Hr(s) {
            if (!s) return '';
            var parts = s.split(':').map(Number);
            var h24 = parts[0], m = parts[1];
            var period = h24 >= 12 ? 'PM' : 'AM';
            var h12 = h24 % 12 || 12;
            return String(h12).padStart(2,'0') + ':' + String(m).padStart(2,'0') + ' ' + period;
        }

        function getPriorityColor(priority) {
            if (priority === 'High')   return '#dc2626';
            if (priority === 'Medium') return '#d97706';
            return '#16a34a';
        }

        function showToast(message) {
            var toast = document.getElementById('editTaskToast');
            if (!toast) {
                toast = document.createElement('div');
                toast.id = 'editTaskToast';
                toast.style.cssText = 'position:fixed;bottom:2rem;right:2rem;z-index:99999;background:linear-gradient(135deg,#f97316,#ea580c);color:white;padding:0.75rem 1.5rem;border-radius:0.75rem;font-weight:600;font-size:0.9rem;box-shadow:0 8px 24px rgba(249,115,22,0.35);display:flex;align-items:center;gap:0.5rem;transform:translateY(20px);opacity:0;transition:all 0.35s cubic-bezier(0.34,1.56,0.64,1);';
                document.body.appendChild(toast);
            }
            toast.innerHTML = '<i class="fa-solid fa-check-circle"></i> ' + message;
            requestAnimationFrame(function() {
                toast.style.transform = 'translateY(0)';
                toast.style.opacity   = '1';
            });
            clearTimeout(toast._timer);
            toast._timer = setTimeout(function() {
                toast.style.transform = 'translateY(20px)';
                toast.style.opacity   = '0';
            }, 3000);
        }

        function openEditModal(row) {
            activeRow = row;

            // Task Name
            var nameCell = row.querySelector('td:nth-child(1)');
            if (fName) fName.value = nameCell ? nameCell.textContent.trim() : '';

            // Priority
            var priCell = row.querySelector('td:nth-child(2)');
            var priText = priCell ? priCell.textContent.trim().toLowerCase() : '';
            if (fPriority) {
                if (priText.indexOf('high') !== -1) fPriority.value = 'High';
                else if (priText.indexOf('medium') !== -1 || priText.indexOf('med') !== -1) fPriority.value = 'Medium';
                else fPriority.value = 'Low';
            }

            // Description
            var descText = row.dataset.taskDescription || '';
            if (fDescription) {
                fDescription.value = descText;
            }

            // Date
            var rawDate = row.dataset.taskDate || '';
            if (!rawDate) { var dc = row.querySelector('td:nth-child(3)'); if (dc) rawDate = dc.textContent.trim(); }
            if (fDate) {
                if (rawDate) {
                    var d = new Date(rawDate);
                    if (!isNaN(d.getTime())) {
                        fDate.value = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
                    } else { fDate.value = ''; }
                } else { fDate.value = ''; }
            }

            // Time
            var timeText = row.dataset.taskTime || '';
            if (!timeText) { var tc = row.querySelector('td.time-col'); if (tc) timeText = tc.textContent.trim(); }
            if (fTime) fTime.value = convertTo24Hr(timeText);

            // Assignees
            fCBs().forEach(function(cb) { cb.checked = false; });
            var aEl = row.querySelector('.task-assignee');
            var aData = aEl ? aEl.getAttribute('data-assignees') : null;
            if (aData) {
                try {
                    var names = JSON.parse(aData);
                    fCBs().forEach(function(cb) {
                        var cbFirst = cb.value.split(' ')[0].toLowerCase();
                        cb.checked = names.some(function(n) { return n.toLowerCase().indexOf(cbFirst) !== -1 || cb.value.toLowerCase().indexOf(n.toLowerCase()) !== -1; });
                    });
                } catch(e) {}
            }

            if (editModal) {
                editModal.classList.add('visible', 'open');
                document.body.style.overflow = 'hidden';
            }
        }

        function closeEditModal() {
            if (editModal) editModal.classList.remove('visible', 'open');
            document.body.style.overflow = '';
            activeRow = null;
        }

        function saveTaskEdits() {
            if (!activeRow) return;
            var oldName = activeRow.dataset.taskName || '';
            var oldDesc = activeRow.dataset.taskDescription || '';
            
            var newName     = fName ? fName.value.trim() : '';
            var newPriority = fPriority ? fPriority.value : (activeRow.dataset.taskPriority || 'Low');
            var newDescription = fDescription ? fDescription.value.trim() : '';
            var newDateVal  = fDate ? fDate.value : '';
            var newTimeVal  = fTime ? fTime.value : '';

            if (!newName) {
                if (fName) { fName.style.borderColor = '#ef4444'; fName.focus(); }
                return;
            }
            if (fName) fName.style.borderColor = '';

            var nc = activeRow.querySelector('td:nth-child(1)');
            if (nc) nc.textContent = newName;

            var pc = activeRow.querySelector('td:nth-child(2)');
            if (pc) {
                var color = getPriorityColor(newPriority);
                pc.innerHTML = '<div style="display:flex;align-items:center;gap:0.35rem;color:' + color + ';font-weight:600;"><i class="fa-solid fa-flag" style="color:' + color + ';font-size:0.75em;"></i>' + newPriority + '</div>';
            }

            if (newDateVal) {
                var dc2 = activeRow.querySelector('td:nth-child(3)');
                if (dc2) {
                    var d2 = new Date(newDateVal);
                    if (!isNaN(d2.getTime())) dc2.textContent = d2.toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });
                }
            }

            if (newTimeVal) {
                var tc2 = activeRow.querySelector('td.time-col');
                if (tc2) tc2.textContent = convertTo12Hr(newTimeVal);
            }

            activeRow.dataset.taskName     = newName;
            activeRow.dataset.taskPriority = newPriority;
            activeRow.dataset.taskDescription = newDescription;
            if (newDateVal) activeRow.dataset.taskDate = newDateVal;
            if (newTimeVal) activeRow.dataset.taskTime = convertTo12Hr(newTimeVal);

            var checkedCBs = Array.from(fCBs()).filter(function(cb) { return cb.checked; });
            var nms = checkedCBs.map(function(cb) { return cb.value; });

            if (checkedCBs.length > 0) {
                var ac = activeRow.querySelector('td:nth-child(5)');
                if (ac) {
                    var cnt = nms.length === 1 ? '1 person' : nms.length + ' people';
                    ac.innerHTML = '<div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;"><span style="font-size:0.82rem;color:#475569;font-weight:600;">' + cnt + '</span><span style="font-size:0.78rem;color:#64748b;background:#f1f5f9;padding:2px 8px;border-radius:20px;" title="' + nms.join(', ') + '">' + nms.join(', ') + '</span></div>';
                }
            }

            if (typeof activeRow._updateCard === 'function') {
                var asStr = nms.length > 0 ? nms.join(', ') : 'Unassigned';
                activeRow._updateCard(newName, newPriority, newDescription, newDateVal, newTimeVal, asStr);
            }

            // Sync with global tasksData
            if (typeof tasksData !== 'undefined') {
                var updatedTasks = false;
                var taskId = activeRow.dataset.taskId; // Get exact ID if available
                
                Object.keys(tasksData).forEach(function(type) {
                    tasksData[type].forEach(function(task) {
                        // Match either by explicit ID or fallback to the exact name and description (for backward compatibility if missing ID)
                        var isMatch = false;
                        if (taskId && String(task.id) === String(taskId)) {
                            isMatch = true;
                        } else if (!taskId && task.title === oldName && ((task.desc === oldDesc) || (!task.desc && oldDesc === ''))) {
                            isMatch = true;
                        }

                        if (isMatch) {
                            task.title = newName;
                            task.desc = newDescription;
                            task.badge = newPriority;
                            if (newDateVal) {
                                var dt = new Date(newDateVal);
                                var now = new Date();
                                var disp = (dt.getDate() === now.getDate() && dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear()) ? "Today" : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                task.time = disp;
                                task.rawDate = newDateVal;
                            }
                            if (newTimeVal) task.time = convertTo12Hr(newTimeVal);
                            if (nms.length > 0) task.assignees = nms;
                            updatedTasks = true;
                        }
                    });
                });
                if (updatedTasks && typeof renderTasks === 'function') {
                    renderTasks(typeof currentFilter !== 'undefined' ? currentFilter : 'daily');
                }
            }

            closeEditModal();
            showToast('Task updated successfully!');
        }

        var staticTableBody = document.getElementById('taskListTableBody');
        if (staticTableBody) {
            staticTableBody.addEventListener('click', function(e) {
                var editBtn = e.target.closest('.tl-edit-btn');
                if (editBtn) {
                    e.stopPropagation();
                    var row = editBtn.closest('.task-list-row');
                    if (row) openEditModal(row);
                }
            });
        }

        if (closeEditBtn)  closeEditBtn.addEventListener('click',  closeEditModal);
        if (cancelEditBtn) cancelEditBtn.addEventListener('click', closeEditModal);
        if (saveEditBtn)   saveEditBtn.addEventListener('click',   saveTaskEdits);

        if (editModal) {
            editModal.addEventListener('click', function(e) {
                if (e.target === editModal) closeEditModal();
            });
        }

        if (fName) {
            fName.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') saveTaskEdits();
            });
        }

        if (saveEditBtn) {
            saveEditBtn.addEventListener('mouseover', function() {
                saveEditBtn.style.transform = 'translateY(-2px)';
                saveEditBtn.style.boxShadow = '0 6px 16px rgba(234,88,12,0.4)';
            });
            saveEditBtn.addEventListener('mouseout', function() {
                saveEditBtn.style.transform = '';
                saveEditBtn.style.boxShadow = '0 4px 12px rgba(234,88,12,0.3)';
            });
        }

        // ── Delegate: Edit buttons inside #assignedTasksList ──
        var assignedList2 = document.getElementById('assignedTasksList');
        if (assignedList2) {
            assignedList2.addEventListener('click', function(e) {
                var editBtn2 = e.target.closest('.unique-edit-assigned-btn');
                if (!editBtn2) return;
                e.stopPropagation();

                var card = editBtn2.closest('.assigned-task-item');
                if (!card) return;

                // Build a synthetic row-like object that openEditModal can use
                // We'll set activeRow manually from card data attributes
                var syntheticRow = {
                    querySelector: function(sel) {
                        // Map selectors to card data
                        if (sel === 'td:nth-child(1)')  return { textContent: card.dataset.taskName || '' };
                        if (sel === 'td:nth-child(2)')  return { textContent: card.dataset.taskPriority || '' };
                        if (sel === 'td:nth-child(3)')  return { textContent: card.dataset.taskDate || '' };
                        if (sel === 'td.time-col')       return card.dataset.taskTime ? { textContent: card.dataset.taskTime } : null;
                        if (sel === 'td:nth-child(6) span' || sel === 'td:last-of-type span') return { textContent: card.dataset.taskStatus || 'Pending' };
                        if (sel === '.task-assignee') return null;
                        return null;
                    },
                    dataset: {
                        taskId:       card.dataset.taskId || '',
                        taskName:     card.dataset.taskName || '',
                        taskPriority: card.dataset.taskPriority || '',
                        taskDate:     card.dataset.taskDate || '',
                        taskTime:     card.dataset.taskTime || '',
                        taskStatus:   card.dataset.taskStatus || 'Pending',
                        taskDescription: card.dataset.taskDescription || ''
                    },
                    // After save, we update the card in-place
                    _card: card
                };

                // Expose a hook so saveTaskEdits can also update the card
                syntheticRow._updateCard = function(name, priority, descVal, dateVal, timeVal, assigneeNames) {
                    var nameEl = card.querySelector('.atl-task-name');
                    if (nameEl) { nameEl.textContent = name; nameEl.title = name; }

                    var descEl = card.querySelector('.atl-task-desc');
                    if (descEl) { descEl.textContent = descVal; descEl.title = descVal; }

                    var badgeEl = card.querySelector('.atl-priority-badge');
                    if (badgeEl) {
                        var bc = priority === 'High' ? 'high' : priority === 'Medium' ? 'medium' : 'low';
                        badgeEl.className = 'atl-priority-badge ' + bc;
                        badgeEl.textContent = priority;
                    }

                    var assigneeEl2 = card.querySelector('.atl-assignee');
                    if (assigneeEl2 && assigneeNames) assigneeEl2.innerHTML = '<i class="fa-solid fa-users"></i> ' + assigneeNames;

                    var dateEl = card.querySelector('.atl-date');
                    if (dateEl && dateVal) {
                        var d3 = new Date(dateVal);
                        if (!isNaN(d3.getTime())) dateEl.innerHTML = '<i class="fa-regular fa-calendar"></i> ' + d3.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    }

                    card.dataset.taskName     = name;
                    card.dataset.taskPriority = priority;
                    card.dataset.taskDescription = descVal;
                    if (dateVal) card.dataset.taskDate = dateVal;
                    if (timeVal) card.dataset.taskTime = timeVal;
                };

                // Patch openEditModal to handle this synthetic row
                activeRow = syntheticRow;

                if (fName)     fName.value = syntheticRow.dataset.taskName;
                if (fPriority) {
                    var p = syntheticRow.dataset.taskPriority.toLowerCase();
                    if (p.indexOf('high') !== -1)        fPriority.value = 'High';
                    else if (p.indexOf('medium') !== -1) fPriority.value = 'Medium';
                    else                                 fPriority.value = 'Low';
                }
                if (fDescription) {
                    fDescription.value = syntheticRow.dataset.taskDescription || '';
                }
                if (fDate) {
                    var rawD = syntheticRow.dataset.taskDate;
                    if (rawD) {
                        var d4 = new Date(rawD);
                        fDate.value = isNaN(d4.getTime()) ? '' :
                            d4.getFullYear() + '-' + String(d4.getMonth()+1).padStart(2,'0') + '-' + String(d4.getDate()).padStart(2,'0');
                    } else { fDate.value = ''; }
                }
                if (fTime) fTime.value = convertTo24Hr(syntheticRow.dataset.taskTime || '');
                fCBs().forEach(function(cb) { cb.checked = false; });

                if (editModal) {
                    editModal.classList.add('visible', 'open');
                    document.body.style.overflow = 'hidden';
                }
            });

            // Patch saveTaskEdits to also update the card when activeRow is a synthetic row
            var origSave = typeof saveTaskEdits === 'function' ? saveTaskEdits : null;
            // We override the save button click to handle synthetic rows
            if (saveEditBtn) {
                saveEditBtn.addEventListener('click', function() {
                    if (activeRow && activeRow._updateCard) {
                        // It's a card from assigned list — update card directly
                        var newName2     = fName     ? fName.value.trim()     : '';
                        var newPriority2 = fPriority ? fPriority.value        : (activeRow.dataset.taskPriority || 'Low');
                        var newDesc2     = fDescription ? fDescription.value.trim() : '';
                        var newDate2     = fDate     ? fDate.value            : '';
                        var newTime2     = fTime     ? fTime.value            : '';
                        if (!newName2) { if (fName) { fName.style.borderColor='#ef4444'; fName.focus(); } return; }
                        if (fName) fName.style.borderColor = '';
                        var cbs = Array.from(fCBs()).filter(function(cb) { return cb.checked; });
                        var names2 = cbs.map(function(cb) { return cb.value; }).join(', ');
                        activeRow._updateCard(newName2, newPriority2, newDesc2, newDate2, newTime2, names2 || null);
                        if (editModal) editModal.classList.remove('visible', 'open');
                        document.body.style.overflow = '';
                        showToast('Task updated successfully!');
                        activeRow = null;
                    }
                }, true); // Use capture so it fires before the normal saveEditBtn listener
            }
        }
    })();

    // =====================================================
    // TASK SECTION TOGGLE LOGIC
    // =====================================================
    const dailyTasksToggle = document.getElementById('dailyTasksToggle');
    const managerTasksToggle = document.getElementById('managerTasksToggle');
    const myDailyTasksSection = document.getElementById('myDailyTasksSection');
    const managerAssignedTasksSection = document.getElementById('managerAssignedTasksSection');

    if (dailyTasksToggle && managerTasksToggle && myDailyTasksSection && managerAssignedTasksSection) {
        function updateTaskSectionVisibility() {
            if (dailyTasksToggle.checked) {
                myDailyTasksSection.style.display = '';
                managerAssignedTasksSection.style.display = 'none';
            } else {
                myDailyTasksSection.style.display = 'none';
                managerAssignedTasksSection.style.display = '';
            }
        }
        
        dailyTasksToggle.addEventListener('change', updateTaskSectionVisibility);
        managerTasksToggle.addEventListener('change', updateTaskSectionVisibility);
    }

});
    