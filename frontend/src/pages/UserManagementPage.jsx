import React, { useState, useEffect } from 'react';
import { PageHeader, StatusBadge } from '../components/ui/Cards';
import ModalPortal from '../components/ui/ModalPortal';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  UserPlus,
  Search,
  Edit2,
  Trash2,
  AlertCircle,
  CheckCircle2,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [users, setUsers] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [notificationType, setNotificationType] = useState('success');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Facility Manager',
    department: '',
    phone: '',
    assignedBuilding: '',
    assignedBuildings: [],
  });

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    role: '',
    status: '',
    department: '',
    assignedBuilding: '',
    assignedBuildings: [],
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (roleFilter !== 'All') params.role = roleFilter;
      const res = await api.get('/users', { params });
      if (res.data?.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBuildings = async () => {
    try {
      const res = await api.get('/buildings', { params: { limit: 100 } });
      if (res.data?.success) {
        setBuildings(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching buildings:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchBuildings();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, roleFilter]);

  const showToast = (msg, type = 'success') => {
    setNotification(msg);
    setNotificationType(type);
    setTimeout(() => setNotification(null), 4000);
  };

  const openCreateModal = () => {
    setCreateForm({
      name: '',
      email: '',
      password: '',
      role: 'Facility Manager',
      department: '',
      phone: '',
      assignedBuilding: '',
      assignedBuildings: [],
    });
    setCreateError('');
    setShowPassword(false);
    setShowCreateModal(true);
  };

  const toggleFormBuilding = (setter, buildingId) => {
    setter((prev) => {
      const current = Array.isArray(prev.assignedBuildings) ? prev.assignedBuildings : [];
      const exists = current.includes(buildingId);
      const next = exists ? current.filter((id) => id !== buildingId) : [...current, buildingId];
      return {
        ...prev,
        assignedBuildings: next,
        assignedBuilding: next[0] || '',
      };
    });
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreateLoading(true);

    try {
      const payload = {
        name: createForm.name,
        email: createForm.email,
        password: createForm.password,
        role: createForm.role,
        department: createForm.department || 'General',
        phone: createForm.phone,
      };
      if (createForm.role === 'Facility Manager') {
        payload.assignedBuildings = createForm.assignedBuildings;
        if (createForm.assignedBuildings[0]) {
          payload.assignedBuilding = createForm.assignedBuildings[0];
        }
      } else if (createForm.assignedBuilding) {
        payload.assignedBuilding = createForm.assignedBuilding;
        payload.assignedBuildings = [createForm.assignedBuilding];
      }

      const res = await api.post('/auth/admin/create-user', payload);
      if (res.data?.success) {
        showToast(`${createForm.role} "${createForm.name}" created successfully!`);
        setShowCreateModal(false);
        fetchUsers();
      }
    } catch (err) {
      setCreateError(err.response?.data?.message || err.message || 'Failed to create user');
    } finally {
      setCreateLoading(false);
    }
  };

  const openEditModal = (u) => {
    const ids = new Set();
    if (Array.isArray(u.assignedBuildings)) {
      u.assignedBuildings.forEach((b) => {
        if (b) ids.add(String(b._id || b));
      });
    }
    if (u.assignedBuilding) {
      ids.add(String(u.assignedBuilding._id || u.assignedBuilding));
    }
    const assignedList = Array.from(ids);

    setEditingUser(u);
    setEditForm({
      role: u.role,
      status: u.status,
      department: u.department || '',
      assignedBuilding: assignedList[0] || '',
      assignedBuildings: assignedList,
    });
    setShowEditModal(true);
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        role: editForm.role,
        status: editForm.status,
        department: editForm.department,
      };
      if (editForm.role === 'Facility Manager') {
        payload.assignedBuildings = editForm.assignedBuildings;
        payload.assignedBuilding = editForm.assignedBuildings[0] || null;
      } else {
        payload.assignedBuilding = editForm.assignedBuilding || null;
        payload.assignedBuildings = editForm.assignedBuilding ? [editForm.assignedBuilding] : [];
      }
      await api.put(`/users/${editingUser._id}`, payload);
      showToast(`User "${editingUser.name}" updated successfully!`);
      setShowEditModal(false);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleDeleteUser = async (u) => {
    if (u._id === currentUser?._id) {
      showToast('You cannot delete your own account!', 'error');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete "${u.name}" (${u.role})? This cannot be undone.`)) {
      return;
    }
    try {
      await api.delete(`/users/${u._id}`);
      showToast(`User "${u.name}" deleted.`);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const getRoleBadgeClasses = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
      case 'Facility Manager':
        return 'bg-teal-500/15 text-teal-400 border border-teal-500/30';
      case 'Resident':
        return 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus User & Access Management"
        description="Admin can create Facility Managers & assign buildings. Manage role-based access for all campus users."
        actions={
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            <span>Create User</span>
          </button>
        }
      />

      {notification && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-bold ${
            notificationType === 'error'
              ? 'border-rose-500/35 bg-rose-500/15 text-rose-300'
              : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
          }`}
        >
          {notificationType === 'error' ? (
            <AlertCircle className="h-4 w-4 text-rose-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          )}
          <span>{notification}</span>
        </div>
      )}

      {/* Filter and Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-800/85 bg-[#0D1526] p-4 shadow-lg">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search member by name, role or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-emerald-500/60 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          {['All', 'Admin', 'Facility Manager', 'Resident'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                roleFilter === r
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-[#131E36] text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Users table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800/85 bg-[#0D1526] shadow-xl">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-500 border-t-transparent" />
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#09101E] text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">User</th>
                  <th className="px-6 py-3.5 font-semibold">Assigned Role</th>
                  <th className="px-6 py-3.5 font-semibold">Department</th>
                  <th className="px-6 py-3.5 font-semibold">Assigned Building</th>
                  <th className="px-6 py-3.5 font-semibold">Status</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-[#131E36]/60 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 font-bold text-emerald-400 text-xs">
                          {u.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <span className="font-bold text-white block">{u.name}</span>
                          <span className="text-[11px] font-mono text-slate-400">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold ${getRoleBadgeClasses(u.role)}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{u.department || '-'}</td>
                    <td className="px-6 py-4 text-slate-300">
                      {(() => {
                        const list = Array.isArray(u.assignedBuildings) && u.assignedBuildings.length > 0
                          ? u.assignedBuildings
                          : u.assignedBuilding
                          ? [u.assignedBuilding]
                          : [];
                        if (list.length === 0) return '-';
                        return (
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {list.map((b, idx) => (
                              <span
                                key={b?._id || idx}
                                className="inline-flex items-center rounded-md border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 text-[10px] font-semibold text-teal-300"
                                title={b?.name || ''}
                              >
                                {b?.name || b?.code || 'Assigned'}
                              </span>
                            ))}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={u.status || 'Active'} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(u)}
                          className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/15 cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u)}
                          className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <ModalPortal onClose={() => setShowCreateModal(false)}>
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0D1526] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Create New User</h3>
                <p className="text-xs text-slate-400 mt-1">Admin can create Facility Managers, Residents, or Admin accounts.</p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {createError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 p-2.5 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateUser} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-300">Full Name *</label>
                <input
                  type="text"
                  required
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  placeholder="e.g. Ramesh Sharma"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300">Email *</label>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="e.g. ramesh@sparkwatch.io"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300">Password *</label>
                <div className="relative mt-1">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    placeholder="Min 6 characters"
                    className="w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 pr-10 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300">Role *</label>
                  <select
                    value={createForm.role}
                    onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  >
                    <option value="Facility Manager">Facility Manager</option>
                    <option value="Admin">Admin</option>
                    <option value="Resident">Resident</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-300">Department</label>
                  <input
                    type="text"
                    value={createForm.department}
                    onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })}
                    placeholder="e.g. Estate Dept"
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300">Phone (Optional)</label>
                <input
                  type="text"
                  value={createForm.phone}
                  onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                  placeholder="+91 98765xxxxx"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                />
              </div>

              {createForm.role === 'Facility Manager' ? (
                <div>
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-slate-300">
                      Assigned Buildings (Multiple Allowed)
                    </label>
                    <span className="text-[11px] font-semibold text-emerald-400">
                      {createForm.assignedBuildings.length} selected
                    </span>
                  </div>
                  <div className="mt-1.5 max-h-40 overflow-y-auto rounded-xl border border-slate-800 bg-[#131E36] p-2 space-y-1.5">
                    {buildings.length === 0 ? (
                      <p className="text-xs text-slate-500 px-2 py-1">No buildings found.</p>
                    ) : (
                      buildings.map((b) => {
                        const checked = createForm.assignedBuildings.includes(b._id);
                        return (
                          <label
                            key={b._id}
                            className={`flex items-center justify-between rounded-lg px-2.5 py-2 cursor-pointer transition-colors ${
                              checked
                                ? 'bg-emerald-500/15 border border-emerald-500/35 text-white'
                                : 'hover:bg-slate-800/60 border border-transparent text-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleFormBuilding(setCreateForm, b._id)}
                                className="h-3.5 w-3.5 rounded border-slate-600 accent-emerald-500 cursor-pointer"
                              />
                              <span className="text-xs font-semibold">{b.name}</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">{b.code}</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="font-semibold text-slate-300">Assigned Building (Optional)</label>
                  <select
                    value={createForm.assignedBuilding}
                    onChange={(e) => setCreateForm({ ...createForm, assignedBuilding: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  >
                    <option value="">None</option>
                    {buildings.map((b) => (
                      <option key={b._id} value={b._id}>{b.name} ({b.code})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 cursor-pointer disabled:opacity-50"
                >
                  {createLoading ? 'Creating...' : `Create ${createForm.role}`}
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}

      {/* Edit User Modal */}
      {showEditModal && editingUser && (
        <ModalPortal onClose={() => setShowEditModal(false)}>
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-[#0D1526] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Edit User</h3>
                <p className="text-xs text-slate-400 mt-1">{editingUser.name} ({editingUser.email})</p>
              </div>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditUser} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300">Role</label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Facility Manager">Facility Manager</option>
                    <option value="Resident">Resident</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-300">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300">Department</label>
                <input
                  type="text"
                  value={editForm.department}
                  onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                />
              </div>

              {editForm.role === 'Facility Manager' ? (
                <div>
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-slate-300">
                      Assigned Buildings (Multiple Allowed)
                    </label>
                    <span className="text-[11px] font-semibold text-emerald-400">
                      {editForm.assignedBuildings.length} selected
                    </span>
                  </div>
                  <div className="mt-1.5 max-h-40 overflow-y-auto rounded-xl border border-slate-800 bg-[#131E36] p-2 space-y-1.5">
                    {buildings.length === 0 ? (
                      <p className="text-xs text-slate-500 px-2 py-1">No buildings found.</p>
                    ) : (
                      buildings.map((b) => {
                        const checked = editForm.assignedBuildings.includes(b._id);
                        return (
                          <label
                            key={b._id}
                            className={`flex items-center justify-between rounded-lg px-2.5 py-2 cursor-pointer transition-colors ${
                              checked
                                ? 'bg-emerald-500/15 border border-emerald-500/35 text-white'
                                : 'hover:bg-slate-800/60 border border-transparent text-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleFormBuilding(setEditForm, b._id)}
                                className="h-3.5 w-3.5 rounded border-slate-600 accent-emerald-500 cursor-pointer"
                              />
                              <span className="text-xs font-semibold">{b.name}</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">{b.code}</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="font-semibold text-slate-300">Assigned Building</label>
                  <select
                    value={editForm.assignedBuilding}
                    onChange={(e) => setEditForm({ ...editForm, assignedBuilding: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  >
                    <option value="">None</option>
                    {buildings.map((b) => (
                      <option key={b._id} value={b._id}>{b.name} ({b.code})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
