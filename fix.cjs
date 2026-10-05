const fs = require('fs');

// 1. AnnouncementList.tsx
let f1 = 'src/components/AnnouncementList.tsx';
let d1 = fs.readFileSync(f1, 'utf8');
if(!d1.includes('const [title, setTitle]')) {
    d1 = d1.replace(/const queryClient = useQueryClient\(\);/, "const queryClient = useQueryClient();\n  const [title, setTitle] = useState('');\n  const [body, setBody] = useState('');\n  const [status, setStatus] = useState<'published' | 'draft'>('draft');\n  const [showModal, setShowModal] = useState(false);");
    d1 = d1.replace(/import React from 'react';/, "import React, { useState } from 'react';");
    fs.writeFileSync(f1, d1);
}

// 2. ExtensionManagerModal.tsx
let f2 = 'src/components/ExtensionManagerModal.tsx';
let d2 = fs.readFileSync(f2, 'utf8');
if(!d2.includes('const [targetType, setTargetType]')) {
    d2 = d2.replace(/const queryClient = useQueryClient\(\);/, "const queryClient = useQueryClient();\n  const [targetType, setTargetType] = useState<'student' | 'group'>('student');\n  const [targetId, setTargetId] = useState('');\n  const [extendedDueAt, setExtendedDueAt] = useState('');\n  const [reason, setReason] = useState('');");
    d2 = d2.replace(/import React from 'react';/, "import React, { useState } from 'react';");
    fs.writeFileSync(f2, d2);
}

// 3. ForumList.tsx
let f3 = 'src/components/ForumList.tsx';
let d3 = fs.readFileSync(f3, 'utf8');
d3 = d3.replace(/if \(selectedForum\) \{\n\s*openForum\(selectedForum\);\n\s*\}/g, "if (selectedForum) openForum(selectedForum);");
d3 = d3.replace(/openForum\(selectedForum\);/g, "if (selectedForum) openForum(selectedForum);");
fs.writeFileSync(f3, d3);

// 4. GroupManager.tsx
let f4 = 'src/components/GroupManager.tsx';
let d4 = fs.readFileSync(f4, 'utf8');
d4 = d4.replace(/const \[submitting, setSubmitting\] = useState\(false\);\n/g, "");
d4 = d4.replace(/\{submitting \? 'Creating\.\.\.' : 'Create Group'\}/g, "{createGroupMut.isPending ? 'Creating...' : 'Create Group'}");
fs.writeFileSync(f4, d4);
