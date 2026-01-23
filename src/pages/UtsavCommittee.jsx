import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import { db } from '../lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { User as UserIcon } from 'lucide-react';

const UtsavCommittee = () => {
    const { t } = useTranslation();
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                setLoading(true);
                const q = query(collection(db, "utsav_members"), orderBy("timestamp", "desc"));
                const querySnapshot = await getDocs(q);
                // Filter by selected year
                const list = querySnapshot.docs
                    .map(doc => ({ id: doc.id, ...doc.data() }))
                    .filter(member => member.year === selectedYear);

                // Optional: Sort by Role hierarchy if needed
                setMembers(list);
            } catch (error) {
                console.error("Error fetching utsav members:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMembers();
    }, [selectedYear]);

    // Role Hierarchy for sorting/display
    const roles = ['President', 'Vice President', 'Secretary', 'Joint Secretary', 'Treasurer', 'Committee Member', 'Member', 'Volunteer'];

    const sortedMembers = [...members].sort((a, b) => {
        return roles.indexOf(a.role) - roles.indexOf(b.role);
    });

    return (
        <Layout>
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col items-center justify-center mb-10 space-y-4">
                    <h1 className="text-3xl md:text-5xl font-bold text-primary text-center">{t('committee.utsav_title')}</h1>
                    <p className="text-text-muted text-center max-w-2xl">
                        {t('committee.subtitle')} {selectedYear}.
                    </p>

                    <div className="flex items-center gap-2 mt-4 bg-white p-2 rounded-lg shadow-sm border border-border">
                        <label className="font-medium text-text-muted">Select Year:</label>
                        <select
                            className="bg-transparent font-bold focus:outline-none text-primary cursor-pointer"
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                        >
                            {[...Array(5)].map((_, i) => {
                                const year = (new Date().getFullYear() + 1 - i).toString();
                                return <option key={year} value={year}>{year}</option>;
                            })}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">Loading...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {sortedMembers.map(member => (
                            <Card key={member.id} className="flex flex-col items-center text-center p-6 hover:shadow-lg transition-shadow">
                                <div className="h-32 w-32 rounded-full overflow-hidden bg-gray-100 mb-4 border-4 border-white shadow-md">
                                    {member.photoURL ? (
                                        <img src={member.photoURL} alt={member.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center text-gray-400">
                                            <UserIcon size={48} />
                                        </div>
                                    )}
                                </div>
                                <h3 className="text-xl font-bold text-gray-800">{member.name}</h3>
                                <div className="mt-2 mb-3">
                                    <span className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold">
                                        {member.role}
                                    </span>
                                </div>
                                {member.phone && (
                                    <p className="text-sm text-text-muted mt-auto">
                                        {member.phone}
                                    </p>
                                )}
                            </Card>
                        ))}
                    </div>
                )}

                {!loading && sortedMembers.length === 0 && (
                    <div className="text-center py-20 text-gray-500">
                        {t('committee.no_members_year', { year: selectedYear })}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default UtsavCommittee;
