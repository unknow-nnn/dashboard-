    const fs = require('fs');

const style = fs.readFileSync('style.css', 'utf8');
let html = fs.readFileSync('index.html', 'utf8');
let js = fs.readFileSync('script.js', 'utf8');

const prefix = 'ed-';

// 1. Find all CSS Variables in style.css
const varRegex = /--[a-zA-Z0-9_\-]+/g;
const allVars = new Set();
let match;
while ((match = varRegex.exec(style)) !== null) {
    allVars.add(match[0]);
}

// 2. Find all IDs in style.css
// #id { ... }, exclude hex colors like #fff
const idRegex = /#([a-zA-Z_][a-zA-Z0-9_\-]*)/g;
const allIds = new Set();
while ((match = idRegex.exec(style)) !== null) {
    const id = match[1];
    // if it's hex, skip
    if (!/^[0-9a-fA-F]{3,6}$/.test(id)) {
        allIds.add(id);
    }
}
// Manually add IDs from JS
const extraIds = [
    'punchBtn', 'punchIcon', 'punchText', 'notifBtn', 'notifBadge', 
    'profileDropdownContainer', 'profileAvatarBtn', 'profileDropdownMenu',
    'calendarViewContainer', 'prevMonthBtn', 'nextMonthBtn', 'currentMonthDisplay',
    'calendarGrid', 'scrollScheduleLeft', 'scrollScheduleRight', 'scheduleScrollWrapper',
    'timelineHeaders', 'timelineGrid', 'timelineEvents', 'currentTimeIndicator',
    'taskSearchInput', 'taskFilterBtn', 'filterDropdown', 'taskSortBtn', 'sortDropdown',
    'taskListTableBody', 'resizeGutter', 'hrPolicyText', 'openPolicyBtn', 'policyBadge',
    'progressText', 'taskPeriodFilter', 'dropdownTrigger', 'currentFilterText',
    'dropdownMenu', 'progressPercentage', 'taskProgressFill', 'taskListContainer',
    'newTaskPriority', 'newTaskInput', 'newTaskDate', 'addTaskBtn', 'drawerOverlay',
    'notifDrawer', 'closeNotif', 'notifContent', 'extendModal', 'closeExtendModal',
    'modalTaskTitle', 'modalDatePicker', 'modalTimeHour', 'modalTimeMinute',
    'modalTimePeriod', 'cancelExtend', 'confirmExtend', 'teamModal', 'closeTeamModal',
    'teamListContainer', 'policyModal', 'policyStepText', 'policyProgressPercent',
    'policyProgressFill', 'policyStepsList', 'hrUploadBtn', 'hrNotifBtn', 'policyTitleDisplay',
    'policyVersionDisplay', 'closePolicyModal', 'policyContentArea', 'policyTextContent',
    'scrollSentinel', 'scrollWarning', 'acceptanceWrapper', 'policyAckCheckbox',
    'policyNameLabel', 'skipPolicyBtn', 'nextPolicyBtn', 'uploadPolicyModal',
    'closeUploadModal', 'upPolicyTitle', 'upPolicyVersion', 'upPolicyContent',
    'submitNewPolicy', 'sendNotifModal', 'closeNotifModal', 'notifTitle', 'notifType',
    'notifMessage', 'submitNewNotif', 'punchInModal', 'closePunchInModal', 'punchInStatus',
    'cameraPreview', 'cameraCanvas', 'grantAccessBtn', 'clickPicBtn', 'currentDate', 'currentTime', 'shiftTimer'
];
extraIds.forEach(id => allIds.add(id));

// 3. Find all Classes in style.css
const clsRegex = /\.([a-zA-Z_][a-zA-Z0-9_\-]*)/g;
const allClasses = new Set();
while ((match = clsRegex.exec(style)) !== null) {
    const cls = match[1];
    allClasses.add(cls);
}
// Add classes used purely in JS (like 'dragging', 'completed', 'visible')
const extraClasses = ['dragging', 'active', 'open', 'visible', 'today', 'has-holiday', 'has-meeting', 'selected', 'holiday-dot', 'on-track', 'at-risk', 'delayed', 'priority-high', 'priority-med', 'priority-low', 'high', 'medium', 'low', 'completed'];
extraClasses.forEach(c => allClasses.add(c));

// Sort elements by length descending
const sortedVars = Array.from(allVars).sort((a, b) => b.length - a.length);
const sortedIds = Array.from(allIds).sort((a, b) => b.length - a.length);
// Filter out standard element names that might be caught as classes, e.g., if there's `.row` vs `row`
const sortedClasses = Array.from(allClasses)
    .filter(c => !c.startsWith('fa-') && c !== 'fa')
    .sort((a, b) => b.length - a.length);

console.log(`Replacing ${sortedVars.length} vars, ${sortedIds.length} IDs, ${sortedClasses.length} classes...`);

// 4. Perform Replacements
let resStyle = style;
let resHtml = html;
let resJs = js;

function replaceWholeWord(text, find, replace) {
    // Escaping regex special chars in 'find'
    const escapedFind = find.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&');
    // We want to match whole words, but CSS vars start with --, ID start with #
    // Let's use custom word boundaries
    const reg = new RegExp(`(?<=[\\s"'.,;:\\(\\[{>]|^)${escapedFind}(?=[\\s"'.,;:\\)\\]\\}\\<]|$|\\\\)`, 'g');
    return text.replace(reg, replace);
}

// Prefix CSS Vars
sortedVars.forEach(v => {
    const newV = '--' + prefix + v.substring(2);
    const escapedV = v.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?<![\\w\\-])` + escapedV + `(?![\\w\\-])`, 'g');
    resStyle = resStyle.replace(regex, newV);
    resHtml = resHtml.replace(regex, newV);
    resJs = resJs.replace(regex, newV);
});

// Prefix IDs
sortedIds.forEach(id => {
    const newId = prefix + id;
    const escapedId = id.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&');
    
    // In HTML attributes: id="id" or for="id"
    resHtml = resHtml.replace(new RegExp(`(id|for)=([\"\'])${escapedId}\\2`, 'g'), `$1=$2${newId}$2`);
    
    // In CSS: #id
    resStyle = resStyle.replace(new RegExp(`#${escapedId}(?![\\w\\-])`, 'g'), `#${newId}`);
    
    // In JS: document.getElementById('id'), querySelector('#id'), querySelector('[id="id"]')
    resJs = resJs.replace(new RegExp(`getElementById\\(([\"\'])${escapedId}\\1\\)`, 'g'), `getElementById($1${newId}$1)`);
    resJs = resJs.replace(new RegExp(`#${escapedId}(?![\\w\\-])`, 'g'), `#${newId}`);
});

// Prefix Classes
sortedClasses.forEach(cls => {
    const newCls = prefix + cls;
    const escapedCls = cls.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&');
    
    // CSS .cls
    resStyle = resStyle.replace(new RegExp(`\\.${escapedCls}(?![\\w\\-])`, 'g'), `.${newCls}`);
    
    // HTML class attributes
    // e.g. class="some-class cls another" -> class="some-class prefix-cls another"
    resHtml = resHtml.replace(/class=([\"\'])(.*?)\1/g, (match, quote, classList) => {
        const words = classList.split(/\s+/);
        const replaced = words.map(w => w === cls ? newCls : w).join(' ');
        return `class=${quote}${replaced}${quote}`;
    });

    // JS
    // .classList.add('cls'), .remove('cls'), .toggle('cls'), .contains('cls')
    resJs = resJs.replace(new RegExp(`classList\\.(add|remove|toggle|contains)\\(([\"\'])${escapedCls}\\2\\)`, 'g'), `classList.$1($2${newCls}$2)`);
    // Element.className = "cls"
    resJs = resJs.replace(new RegExp(`className = ([\"\'])((?:(?!\\1).)*?)\\1`, 'g'), (match, quote, classList) => {
        const replaced = classList.split(/\s+/).map(w => w === cls ? newCls : w).join(' ');
        return `className = ${quote}${replaced}${quote}`;
    });
    // JS template literal `class="cls"`
    resJs = resJs.replace(/class=([\"\'])(.*?)\1/g, (match, quote, classList) => {
        const replaced = classList.split(/\s+/).map(w => w === cls ? newCls : w).join(' ');
        return `class=${quote}${replaced}${quote}`;
    });
    // .querySelector('.cls'), .querySelectorAll('.cls'), .closest('.cls')
    resJs = resJs.replace(new RegExp(`\\.${escapedCls}(?![\\w\\-])`, 'g'), `.${newCls}`);
});


fs.writeFileSync('style.css', resStyle);
fs.writeFileSync('index.html', resHtml);
fs.writeFileSync('script.js', resJs);

console.log('Prefixing complete.');
