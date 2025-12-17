import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Animated,
    Dimensions,
    Modal,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Colors, Gradients } from '../constants/theme';
import { useDiseases, useTreatments } from '../hooks/useSupabase';
import { Disease, Treatment } from '../lib/database.types';

const { width } = Dimensions.get('window');

// Design Colors
const AWARENESS_COLORS = {
    diseases: {
        primary: '#EF4444',
        secondary: '#FEE2E2',
        gradient: ['#EF4444', '#DC2626'] as const,
        light: '#FEF2F2',
    },
    treatments: {
        primary: '#10B981',
        secondary: '#D1FAE5',
        gradient: ['#10B981', '#059669'] as const,
        light: '#ECFDF5',
    },
    glass: 'rgba(255, 255, 255, 0.85)',
    glassBorder: 'rgba(255, 255, 255, 0.6)',
    textPrimary: '#1E293B',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    background: '#F8FAFC',
};

// Tab type
type TabType = 'diseases' | 'treatments';

const AwarenessScreen = () => {
    const [activeTab, setActiveTab] = useState<TabType>('diseases');
    const { diseases, loading: diseasesLoading, error: diseasesError } = useDiseases();
    const { treatments, loading: treatmentsLoading, error: treatmentsError } = useTreatments();

    // Modal states
    const [selectedDisease, setSelectedDisease] = useState<Disease | null>(null);
    const [selectedTreatment, setSelectedTreatment] = useState<Treatment | null>(null);
    const [diseaseModalVisible, setDiseaseModalVisible] = useState(false);
    const [treatmentModalVisible, setTreatmentModalVisible] = useState(false);

    // Tab animation
    const tabAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.spring(tabAnim, {
            toValue: activeTab === 'diseases' ? 0 : 1,
            friction: 8,
            useNativeDriver: true,
        }).start();
    }, [activeTab]);

    const loading = activeTab === 'diseases' ? diseasesLoading : treatmentsLoading;
    const error = activeTab === 'diseases' ? diseasesError : treatmentsError;

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <LinearGradient colors={Gradients.backgroundMedical} style={StyleSheet.absoluteFill} />
                <ActivityIndicator size="large" color={AWARENESS_COLORS[activeTab].primary} />
                <Text style={styles.loadingText}>
                    جاري تحميل {activeTab === 'diseases' ? 'الأمراض' : 'العلاجات'}...
                </Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.loadingContainer}>
                <LinearGradient colors={Gradients.backgroundMedical} style={StyleSheet.absoluteFill} />
                <Ionicons name="alert-circle" size={48} color={Colors.error} />
                <Text style={styles.errorText}>خطأ: {error}</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={Gradients.backgroundMedical} style={StyleSheet.absoluteFill} />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>التوعية الصحية</Text>
                    <Text style={styles.headerSubtitle}>معلومات شاملة عن الأمراض والعلاجات</Text>
                </View>

                {/* Tab Switcher - Glass Style */}
                <View style={styles.tabContainer}>
                    <BlurView intensity={60} tint="light" style={styles.tabBlur}>
                        <Animated.View
                            style={[
                                styles.tabIndicator,
                                {
                                    backgroundColor: AWARENESS_COLORS[activeTab].primary,
                                    transform: [{
                                        translateX: tabAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [0, (width - 56) / 2],
                                        }),
                                    }],
                                },
                            ]}
                        />

                        <TouchableOpacity
                            style={styles.tab}
                            onPress={() => setActiveTab('diseases')}
                        >
                            <MaterialCommunityIcons
                                name="virus"
                                size={20}
                                color={activeTab === 'diseases' ? '#fff' : AWARENESS_COLORS.textSecondary}
                            />
                            <Text style={[
                                styles.tabText,
                                activeTab === 'diseases' && styles.tabTextActive
                            ]}>
                                الأمراض
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.tab}
                            onPress={() => setActiveTab('treatments')}
                        >
                            <MaterialCommunityIcons
                                name="pill"
                                size={20}
                                color={activeTab === 'treatments' ? '#fff' : AWARENESS_COLORS.textSecondary}
                            />
                            <Text style={[
                                styles.tabText,
                                activeTab === 'treatments' && styles.tabTextActive
                            ]}>
                                العلاجات
                            </Text>
                        </TouchableOpacity>
                    </BlurView>
                </View>

                {/* Content */}
                {activeTab === 'diseases' ? (
                    <View>
                        {/* Stats Card */}
                        <View style={styles.statsCard}>
                            <LinearGradient
                                colors={AWARENESS_COLORS.diseases.gradient}
                                style={styles.statsGradient}
                            >
                                <MaterialCommunityIcons name="virus" size={32} color="#fff" />
                                <View style={styles.statsContent}>
                                    <Text style={styles.statsNumber}>{diseases.length}</Text>
                                    <Text style={styles.statsLabel}>مرض في قاعدة البيانات</Text>
                                </View>
                            </LinearGradient>
                        </View>

                        {/* Disease Cards */}
                        {diseases.map((disease, index) => (
                            <DiseaseCard
                                key={disease.id}
                                disease={disease}
                                index={index}
                                onPress={() => {
                                    setSelectedDisease(disease);
                                    setDiseaseModalVisible(true);
                                }}
                            />
                        ))}
                    </View>
                ) : (
                    <View>
                        {/* Stats Card */}
                        <View style={styles.statsCard}>
                            <LinearGradient
                                colors={AWARENESS_COLORS.treatments.gradient}
                                style={styles.statsGradient}
                            >
                                <MaterialCommunityIcons name="pill" size={32} color="#fff" />
                                <View style={styles.statsContent}>
                                    <Text style={styles.statsNumber}>{treatments.length}</Text>
                                    <Text style={styles.statsLabel}>علاج في قاعدة البيانات</Text>
                                </View>
                            </LinearGradient>
                        </View>

                        {/* Treatment Cards */}
                        {treatments.map((treatment, index) => (
                            <TreatmentCard
                                key={treatment.id}
                                treatment={treatment}
                                index={index}
                                onPress={() => {
                                    setSelectedTreatment(treatment);
                                    setTreatmentModalVisible(true);
                                }}
                            />
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Disease Modal */}
            <DiseaseModal
                disease={selectedDisease}
                visible={diseaseModalVisible}
                onClose={() => setDiseaseModalVisible(false)}
            />

            {/* Treatment Modal */}
            <TreatmentModal
                treatment={selectedTreatment}
                visible={treatmentModalVisible}
                onClose={() => setTreatmentModalVisible(false)}
            />
        </View>
    );
};

// ===== DISEASE CARD - Glass Style =====
const DiseaseCard = ({ disease, index, onPress }: { disease: Disease; index: number; onPress: () => void }) => {
    const slideAnim = useRef(new Animated.Value(30)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(slideAnim, { toValue: 0, duration: 400, delay: index * 60, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 1, duration: 400, delay: index * 60, useNativeDriver: true }),
        ]).start();
    }, []);

    const symptomsCount = Array.isArray(disease.symptoms) ? disease.symptoms.length : 0;

    return (
        <Animated.View style={{ transform: [{ translateY: slideAnim }], opacity: opacityAnim }}>
            <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
                <BlurView intensity={50} tint="light" style={styles.glassCard}>
                    {/* Icon */}
                    <View style={[styles.cardIcon, { backgroundColor: AWARENESS_COLORS.diseases.secondary }]}>
                        <MaterialCommunityIcons name="virus" size={28} color={AWARENESS_COLORS.diseases.primary} />
                    </View>

                    {/* Content */}
                    <View style={styles.cardContent}>
                        <Text style={styles.cardTitle}>{disease.name}</Text>
                        <Text style={styles.cardSubtitle} numberOfLines={1}>
                            {disease.description || 'اضغط لقراءة التفاصيل'}
                        </Text>
                        <View style={styles.cardMeta}>
                            <View style={[styles.metaBadge, { backgroundColor: AWARENESS_COLORS.diseases.light }]}>
                                <Ionicons name="warning" size={12} color={AWARENESS_COLORS.diseases.primary} />
                                <Text style={[styles.metaText, { color: AWARENESS_COLORS.diseases.primary }]}>
                                    {symptomsCount} أعراض
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Arrow */}
                    <View style={styles.cardArrow}>
                        <Ionicons name="chevron-back" size={20} color={AWARENESS_COLORS.textMuted} />
                    </View>
                </BlurView>
            </TouchableOpacity>
        </Animated.View>
    );
};

// ===== TREATMENT CARD - Glass Style =====
const TreatmentCard = ({ treatment, index, onPress }: { treatment: Treatment; index: number; onPress: () => void }) => {
    const slideAnim = useRef(new Animated.Value(30)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(slideAnim, { toValue: 0, duration: 400, delay: index * 60, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 1, duration: 400, delay: index * 60, useNativeDriver: true }),
        ]).start();
    }, []);

    const getTypeIcon = (type: string): any => {
        switch (type?.toLowerCase()) {
            case 'medication': return 'pill';
            case 'therapy': return 'heart-pulse';
            case 'surgery': return 'knife';
            default: return 'medical-bag';
        }
    };

    return (
        <Animated.View style={{ transform: [{ translateY: slideAnim }], opacity: opacityAnim }}>
            <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
                <BlurView intensity={50} tint="light" style={styles.glassCard}>
                    {/* Icon */}
                    <View style={[styles.cardIcon, { backgroundColor: AWARENESS_COLORS.treatments.secondary }]}>
                        <MaterialCommunityIcons
                            name={getTypeIcon(treatment.type)}
                            size={28}
                            color={AWARENESS_COLORS.treatments.primary}
                        />
                    </View>

                    {/* Content */}
                    <View style={styles.cardContent}>
                        <Text style={styles.cardTitle}>{treatment.name}</Text>
                        <Text style={styles.cardSubtitle} numberOfLines={1}>
                            {treatment.description || 'اضغط لقراءة التفاصيل'}
                        </Text>
                        <View style={styles.cardMeta}>
                            <View style={[styles.metaBadge, { backgroundColor: AWARENESS_COLORS.treatments.light }]}>
                                <MaterialCommunityIcons name="pill" size={12} color={AWARENESS_COLORS.treatments.primary} />
                                <Text style={[styles.metaText, { color: AWARENESS_COLORS.treatments.primary }]}>
                                    {treatment.type || 'علاج'}
                                </Text>
                            </View>
                            {treatment.price && (
                                <View style={[styles.metaBadge, { backgroundColor: '#FEF3C7' }]}>
                                    <Text style={[styles.metaText, { color: '#D97706' }]}>
                                        {treatment.price} د.ع
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Arrow */}
                    <View style={styles.cardArrow}>
                        <Ionicons name="chevron-back" size={20} color={AWARENESS_COLORS.textMuted} />
                    </View>
                </BlurView>
            </TouchableOpacity>
        </Animated.View>
    );
};

// ===== DISEASE MODAL =====
const DiseaseModal = ({ disease, visible, onClose }: { disease: Disease | null; visible: boolean; onClose: () => void }) => {
    if (!disease) return null;

    return (
        <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header with gradient */}
                    <LinearGradient
                        colors={AWARENESS_COLORS.diseases.gradient}
                        style={styles.modalHeader}
                    >
                        <TouchableOpacity style={styles.modalClose} onPress={onClose}>
                            <Ionicons name="close" size={24} color="#fff" />
                        </TouchableOpacity>
                        <MaterialCommunityIcons name="virus" size={48} color="rgba(255,255,255,0.3)" style={styles.modalHeaderIcon} />
                        <Text style={styles.modalTitle}>{disease.name}</Text>
                    </LinearGradient>

                    <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                        {disease.description && (
                            <Text style={styles.modalDescription}>{disease.description}</Text>
                        )}

                        {/* Symptoms */}
                        {disease.symptoms && disease.symptoms.length > 0 && (
                            <ModalSection
                                title="الأعراض"
                                icon="warning"
                                color="#F59E0B"
                                items={disease.symptoms}
                            />
                        )}

                        {/* Causes */}
                        {disease.causes && disease.causes.length > 0 && (
                            <ModalSection
                                title="الأسباب"
                                icon="help-circle"
                                color="#8B5CF6"
                                items={disease.causes}
                            />
                        )}

                        {/* Prevention */}
                        {disease.prevention && disease.prevention.length > 0 && (
                            <ModalSection
                                title="الوقاية"
                                icon="shield-checkmark"
                                color="#10B981"
                                items={disease.prevention}
                            />
                        )}

                        {/* Complications */}
                        {disease.complications && disease.complications.length > 0 && (
                            <ModalSection
                                title="المضاعفات"
                                icon="alert-circle"
                                color="#EF4444"
                                items={disease.complications}
                            />
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

// ===== TREATMENT MODAL =====
const TreatmentModal = ({ treatment, visible, onClose }: { treatment: Treatment | null; visible: boolean; onClose: () => void }) => {
    if (!treatment) return null;

    return (
        <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header with gradient */}
                    <LinearGradient
                        colors={AWARENESS_COLORS.treatments.gradient}
                        style={styles.modalHeader}
                    >
                        <TouchableOpacity style={styles.modalClose} onPress={onClose}>
                            <Ionicons name="close" size={24} color="#fff" />
                        </TouchableOpacity>
                        <MaterialCommunityIcons name="pill" size={48} color="rgba(255,255,255,0.3)" style={styles.modalHeaderIcon} />
                        <Text style={styles.modalTitle}>{treatment.name}</Text>
                    </LinearGradient>

                    <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                        {treatment.description && (
                            <Text style={styles.modalDescription}>{treatment.description}</Text>
                        )}

                        {/* Treatment Details */}
                        <View style={styles.treatmentDetails}>
                            {treatment.type && (
                                <DetailRow icon="medical-bag" label="النوع" value={treatment.type} color="#8B5CF6" />
                            )}
                            {treatment.dosage && (
                                <DetailRow icon="eyedropper" label="الجرعة" value={treatment.dosage} color="#3B82F6" />
                            )}
                            {treatment.duration && (
                                <DetailRow icon="clock-outline" label="المدة" value={treatment.duration} color="#F59E0B" />
                            )}
                            {treatment.price && (
                                <DetailRow icon="cash" label="السعر" value={`${treatment.price} د.ع`} color="#10B981" />
                            )}
                        </View>

                        {/* Instructions */}
                        {treatment.instructions && (
                            <ModalSection
                                title="تعليمات الاستخدام"
                                icon="list"
                                color="#3B82F6"
                                items={[treatment.instructions]}
                            />
                        )}

                        {/* Side Effects */}
                        {treatment.side_effects && treatment.side_effects.length > 0 && (
                            <ModalSection
                                title="الآثار الجانبية"
                                icon="alert-circle"
                                color="#EF4444"
                                items={treatment.side_effects}
                            />
                        )}

                        {/* Precautions */}
                        {treatment.precautions && treatment.precautions.length > 0 && (
                            <ModalSection
                                title="تحذيرات"
                                icon="warning"
                                color="#F59E0B"
                                items={treatment.precautions}
                            />
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

// ===== MODAL SECTION COMPONENT - Glass Card Style =====
const ModalSection = ({ title, icon, color, items }: { title: string; icon: string; color: string; items: string[] }) => (
    <View style={styles.sectionCard}>
        {/* Header with colored accent */}
        <View style={styles.sectionCardHeader}>
            <View style={[styles.sectionIconContainer, { backgroundColor: color + '15' }]}>
                <Ionicons name={icon as any} size={22} color={color} />
            </View>
            <Text style={[styles.sectionCardTitle, { color }]}>{title}</Text>
            <View style={[styles.sectionBadge, { backgroundColor: color + '15' }]}>
                <Text style={[styles.sectionBadgeText, { color }]}>{items.length}</Text>
            </View>
        </View>

        {/* Items with glass-like background */}
        <View style={styles.sectionCardBody}>
            {items.map((item, i) => (
                <View key={i} style={styles.sectionCardItem}>
                    <View style={[styles.sectionItemNumber, { backgroundColor: color }]}>
                        <Text style={styles.sectionItemNumberText}>{i + 1}</Text>
                    </View>
                    <Text style={styles.sectionCardItemText}>{item}</Text>
                </View>
            ))}
        </View>
    </View>
);

// ===== DETAIL ROW COMPONENT - Glass Card Style =====
const DetailRow = ({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) => (
    <View style={styles.detailCard}>
        <View style={[styles.detailCardIcon, { backgroundColor: color + '15' }]}>
            <MaterialCommunityIcons name={icon as any} size={24} color={color} />
        </View>
        <View style={styles.detailCardContent}>
            <Text style={styles.detailCardLabel}>{label}</Text>
            <Text style={[styles.detailCardValue, { color }]}>{value}</Text>
        </View>
    </View>
);

// ===== STYLES =====
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: AWARENESS_COLORS.background },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    loadingText: { color: AWARENESS_COLORS.textSecondary, fontSize: 16, marginTop: 16 },
    errorText: { color: Colors.error, fontSize: 16, marginTop: 16 },
    scrollView: { flex: 1 },
    content: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 120 },

    header: { marginBottom: 24 },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: AWARENESS_COLORS.textPrimary, textAlign: 'right', marginBottom: 6 },
    headerSubtitle: { fontSize: 15, color: AWARENESS_COLORS.textMuted, textAlign: 'right' },

    // Tab Switcher
    tabContainer: { marginBottom: 24, borderRadius: 16, overflow: 'hidden' },
    tabBlur: { flexDirection: 'row-reverse', padding: 4, position: 'relative' },
    tabIndicator: { position: 'absolute', width: '50%', height: '100%', borderRadius: 12, top: 4, right: 4 },
    tab: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, gap: 6, zIndex: 1 },
    tabText: { fontSize: 15, fontWeight: '600', color: AWARENESS_COLORS.textSecondary },
    tabTextActive: { color: '#fff' },

    // Stats Card
    statsCard: { marginBottom: 20, borderRadius: 20, overflow: 'hidden' },
    statsGradient: { flexDirection: 'row-reverse', alignItems: 'center', padding: 20, gap: 16 },
    statsContent: { flex: 1 },
    statsNumber: { fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'right' },
    statsLabel: { fontSize: 14, color: 'rgba(255,255,255,0.85)', textAlign: 'right' },

    // Glass Card
    glassCard: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        padding: 16,
        borderRadius: 20,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: AWARENESS_COLORS.glassBorder,
        overflow: 'hidden',
    },
    cardIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    cardContent: { flex: 1, marginRight: 14 },
    cardTitle: { fontSize: 17, fontWeight: '700', color: AWARENESS_COLORS.textPrimary, textAlign: 'right', marginBottom: 4 },
    cardSubtitle: { fontSize: 13, color: AWARENESS_COLORS.textMuted, textAlign: 'right', marginBottom: 8 },
    cardMeta: { flexDirection: 'row-reverse', gap: 8 },
    metaBadge: { flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
    metaText: { fontSize: 11, fontWeight: '600' },
    cardArrow: { padding: 8 },

    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '90%', overflow: 'hidden' },
    modalHeader: { padding: 20, paddingTop: 24, position: 'relative' },
    modalHeaderIcon: { position: 'absolute', right: 20, top: 20, opacity: 0.3 },
    modalClose: { position: 'absolute', left: 16, top: 16, zIndex: 1, padding: 8 },
    modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff', textAlign: 'right', marginTop: 20 },
    modalBody: { padding: 20 },
    modalDescription: { fontSize: 16, color: AWARENESS_COLORS.textSecondary, textAlign: 'right', lineHeight: 26, marginBottom: 20 },

    // Modal Section - Glass Card Style
    sectionCard: {
        backgroundColor: AWARENESS_COLORS.glass,
        borderRadius: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: AWARENESS_COLORS.glassBorder,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    sectionCardHeader: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        gap: 12,
    },
    sectionIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sectionCardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
        textAlign: 'right',
    },
    sectionBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 10,
    },
    sectionBadgeText: {
        fontSize: 13,
        fontWeight: '700',
    },
    sectionCardBody: {
        padding: 16,
        paddingTop: 12,
    },
    sectionCardItem: {
        flexDirection: 'row-reverse',
        alignItems: 'flex-start',
        marginBottom: 12,
        gap: 12,
    },
    sectionItemNumber: {
        width: 24,
        height: 24,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sectionItemNumberText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#fff',
    },
    sectionCardItemText: {
        flex: 1,
        fontSize: 15,
        color: AWARENESS_COLORS.textSecondary,
        textAlign: 'right',
        lineHeight: 24,
    },

    // Treatment Details - Glass Card Style
    treatmentDetails: {
        backgroundColor: AWARENESS_COLORS.glass,
        borderRadius: 20,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: AWARENESS_COLORS.glassBorder,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    detailCard: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        padding: 12,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.5)',
        marginBottom: 8,
        gap: 14,
    },
    detailCardIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    detailCardContent: {
        flex: 1,
    },
    detailCardLabel: {
        fontSize: 12,
        color: AWARENESS_COLORS.textMuted,
        textAlign: 'right',
        marginBottom: 2,
    },
    detailCardValue: {
        fontSize: 17,
        fontWeight: '700',
        textAlign: 'right',
    },
});

export default AwarenessScreen;
