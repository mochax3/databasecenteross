import React, { useState } from 'react';
import { Users, FileText, History, Shield, User, FileUp, CheckCircle, XCircle, Edit, LogOut, Lock, Key, AlertCircle, PieChart as PieIcon, BarChart as BarIcon, Download, Eye } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const mockUsers = [
  { username: 'admin1', password: 'password123', role: 'admin', name: 'Admin HRD (Cabang 1)' },
  { username: 'staff_db', password: 'admin123', role: 'staff', name: 'Staff Database Center' }
];

const initialEmployees = [
  { id: 1, nik: 'EMP001', nikKtp: '3201010001', name: 'Budi Santoso', department: 'Operasional', divisi: 'Produksi', posisi: 'Operator', jabatan: 'Operator Mesin A', status: 'Aktif', catatan: '-' },
  { id: 2, nik: 'EMP002', nikKtp: '3201010002', name: 'Siti Aminah', department: 'HRD', divisi: 'Recruitment', posisi: 'Admin', jabatan: 'HR Specialist', status: 'Aktif', catatan: '-' },
  { id: 3, nik: 'EMP003', nikKtp: '3201010003', name: 'Andi Wijaya', department: 'Marketing', divisi: 'Sales', posisi: 'Crew', jabatan: 'Sales Executive', status: 'Aktif', catatan: '-' },
  { id: 4, nik: 'EMP004', nikKtp: '3201010004', name: 'Dewi Lestari', department: 'Kreatif', divisi: 'Desain', posisi: 'Crew', jabatan: 'Graphic Designer', status: 'Resign', catatan: 'Pindah domisili' },
  { id: 5, nik: 'EMP005', nikKtp: '3201010005', name: 'Eko Prasetyo', department: 'Operasional', divisi: 'Logistik', posisi: 'Pengawas', jabatan: 'Supervisor Gudang', status: 'Dikembalikan', catatan: 'Masa percobaan selesai' }
];

const statusOptions = ['Aktif', 'Demosi', 'Promosi', 'Mutasi', 'Resign', 'Dikembalikan'];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [employees, setEmployees] = useState(initialEmployees);
  const [requests, setRequests] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleLogin = (u, p) => {
    const user = mockUsers.find(u_ => u_.username === u && u_.password === p);
    if (user) { setCurrentUser(user); return true; }
    return false;
  };

  const addLog = (action, details) => {
    const newLog = { id: Date.now(), time: new Date().toLocaleString('id-ID'), user: currentUser.name, role: currentUser.role === 'staff' ? 'Staff Database' : 'Admin', action, details };
    setLogs(prev => [newLog, ...prev]);
  };

  const handleFullUpdate = (id, newData) => {
    setEmployees(employees.map(e => e.id === id ? { ...e, ...newData } : e));
    addLog('Update Database', `Mengubah data ${newData.name || id}`);
  };

  const handleDirectUpdate = (id, newJabatan, newDivisi) => {
    setEmployees(employees.map(e => e.id === id ? { ...e, jabatan: newJabatan, divisi: newDivisi } : e));
    addLog('Update Admin', `Mengubah Jabatan/Divisi ${id}`);
  };

  const handleSubmitRequest = (id, reqData) => {
    const emp = employees.find(e => e.id === id);
    setRequests([...requests, { ...reqData, id: Date.now(), empId: id, empName: emp.name, status: 'Pending', timestamp: new Date().toLocaleString('id-ID'), requestedBy: currentUser.name }]);
    addLog('Pengajuan', `Mengajukan status ${reqData.newStatus} untuk ${emp.name}`);
  };

  const handleApprove = (id) => {
    const req = requests.find(r => r.id === id);
    setEmployees(employees.map(e => e.id === req.empId ? { ...e, status: req.newStatus } : e));
    setRequests(requests.map(r => r.id === id ? { ...r, status: 'Approved' } : r));
    addLog('Persetujuan', `Menyetujui perubahan status ${req.empName}`);
  };

  if (!currentUser) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-lg">
        <h1 className="font-bold text-lg">Sistem Database Karyawan</h1>
        <button onClick={() => setCurrentUser(null)} className="flex items-center gap-2 bg-red-600 px-3 py-1 rounded text-sm"><LogOut size={14}/> Logout</button>
      </header>
      <div className="flex flex-1">
        <aside className="w-64 bg-white border-r p-4 space-y-2">
          {['dashboard', 'employees', 'requests', 'logs'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`w-full p-3 rounded-lg capitalize flex items-center gap-3 ${activeTab === tab ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'}`}>
              {tab === 'dashboard' && <PieIcon size={18}/>}
              {tab === 'employees' && <Users size={18}/>}
              {tab === 'requests' && <FileText size={18}/>}
              {tab === 'logs' && <History size={18}/>}
              {tab}
            </button>
          ))}
        </aside>
        <main className="flex-1 p-8">
          {activeTab === 'dashboard' && <Dashboard employees={employees} />}
          {activeTab === 'employees' && <EmployeeList employees={employees} onEdit={(e) => { setSelectedEmp(e); setIsEditModalOpen(true); }} />}
          {activeTab === 'requests' && <RequestList requests={requests} role={currentUser.role} onApprove={handleApprove} />}
          {activeTab === 'logs' && <LogList logs={logs} />}
        </main>
      </div>
      {isEditModalOpen && <EditModal employee={selectedEmp} role={currentUser.role} onClose={() => setIsEditModalOpen(false)} onUpdate={handleFullUpdate} onDirect={handleDirectUpdate} onSubmitReq={handleSubmitRequest} />}
    </div>
  );
}

function Dashboard({ employees }) {
  const statusCounts = statusOptions.reduce((acc, curr) => ({ ...acc, [curr]: employees.filter(e => e.status === curr).length }), {});
  const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  const posCounts = employees.reduce((acc, e) => { acc[e.posisi] = (acc[e.posisi] || 0) + 1; return acc; }, {});
  const posData = Object.entries(posCounts).map(([name, value]) => ({ name, value }));

  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-xl shadow h-80">
        <h3 className="font-bold mb-4">Distribusi Status Karyawan</h3>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
              {statusData.map((e, i) => <Cell key={i} fill={['#10B981', '#F59E0B', '#3B82F6', '#6366F1', '#EF4444', '#64748B'][i % 6]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="bg-white p-6 rounded-xl shadow h-80">
        <h3 className="font-bold mb-4">Distribusi Posisi</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={posData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function EmployeeList({ employees, onEdit }) {
  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b">
          <tr>{['NIK', 'NIK KTP', 'Nama', 'Dept', 'Posisi', 'Status', 'Aksi'].map(h => <th key={h} className="p-4">{h}</th>)}</tr>
        </thead>
        <tbody>
          {employees.map(e => (
            <tr key={e.id} className="border-b">
              <td className="p-4">{e.nik}</td>
              <td className="p-4">{e.nikKtp}</td>
              <td className="p-4 font-semibold">{e.name}</td>
              <td className="p-4">{e.department}</td>
              <td className="p-4">{e.posisi}</td>
              <td className="p-4"><span className="px-2 py-1 bg-slate-100 rounded text-xs">{e.status}</span></td>
              <td className="p-4"><button onClick={() => onEdit(e)} className="text-blue-600 flex items-center gap-1"><Edit size={14}/> Edit</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EditModal({ employee, role, onClose, onUpdate, onDirect, onSubmitReq }) {
  const [reqStatus, setReqStatus] = useState('Promosi');
  const [oa, setOa] = useState('Sudah persetujuan OA');
  const [file, setFile] = useState(null);

  const handleSubmit = () => {
    if (oa === 'Tidak ada persetujuan OA' && !file) { alert('Wajib upload dokumen jika tidak ada persetujuan OA!'); return; }
    onSubmitReq(employee.id, { newStatus: reqStatus, oa, document: file ? file.name : 'No Doc' });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl w-96 space-y-4">
        <h2 className="font-bold">Edit: {employee.name}</h2>
        {role === 'staff' ? (
           <input type="text" placeholder="Status Baru" onChange={e => setReqStatus(e.target.value)} className="border p-2 w-full" />
        ) : (
          <>
            <select className="w-full border p-2" onChange={e => setReqStatus(e.target.value)}>{statusOptions.map(o => <option key={o}>{o}</option>)}</select>
            <div className="space-y-2">
              <label className="flex items-center gap-2"><input type="radio" checked={oa === 'Sudah persetujuan OA'} onChange={() => setOa('Sudah persetujuan OA')} /> Sudah persetujuan OA</label>
              <label className="flex items-center gap-2"><input type="radio" checked={oa === 'Tidak ada persetujuan OA'} onChange={() => setOa('Tidak ada persetujuan OA')} /> Tidak ada persetujuan OA</label>
            </div>
            {oa === 'Tidak ada persetujuan OA' && <input type="file" onChange={e => setFile(e.target.files[0])} className="text-xs" />}
          </>
        )}
        <div className="flex gap-2">
          <button onClick={onClose} className="bg-slate-200 px-4 py-2 rounded">Batal</button>
          <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded">Simpan</button>
        </div>
      </div>
    </div>
  );
}

function RequestList({ requests, role, onApprove }) {
  return (
    <div className="space-y-2">
      {requests.map(r => (
        <div key={r.id} className="bg-white p-4 border rounded flex justify-between items-center">
          <div>
            <p className="font-bold">{r.empName}</p>
            <p className="text-xs">Status: {r.newStatus} | OA: {r.oa} | Doc: {r.document}</p>
          </div>
          {role === 'staff' && r.status === 'Pending' && (
            <div className="flex gap-2">
              <button onClick={() => onApprove(r.id)} className="bg-green-600 text-white px-3 py-1 rounded text-sm">Approve</button>
              <button onClick={() => alert('Reviewing: ' + r.document)} className="bg-slate-600 text-white px-3 py-1 rounded text-sm flex items-center gap-1"><Eye size={14}/> Review</button>
              <button onClick={() => alert('Downloading...')} className="bg-blue-500 text-white px-3 py-1 rounded text-sm flex items-center gap-1"><Download size={14}/> Download</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function LogList({ logs }) {
  return <div className="bg-white p-4 rounded shadow">{logs.map(l => <p key={l.id} className="text-sm border-b py-2">{l.time} - {l.action}: {l.details}</p>)}</div>;
}

function LoginScreen({ onLogin }) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <form className="bg-white p-8 rounded-xl shadow w-80 space-y-4" onSubmit={(e) => { e.preventDefault(); !onLogin(u, p) && alert('Gagal Login'); }}>
        <h2 className="font-bold text-xl text-center">Portal Login</h2>
        <input type="text" placeholder="Username" className="w-full border p-2" onChange={e => setU(e.target.value)} />
        <input type="password" placeholder="Password" className="w-full border p-2" onChange={e => setP(e.target.value)} />
        <button className="w-full bg-blue-600 text-white py-2 rounded">Masuk</button>
      </form>
    </div>
  );
}