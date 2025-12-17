import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Animated,
    Dimensions,
    Modal,
    Switch,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Colors, Gradients } from '../constants/theme';

const { width } = Dimensions.get('window');

// ===== DESIGN COLORS =====
type CategoryColorSet = {
    primary: string;
    gradient: readonly [string, string];
    light: string;
};

const CATEGORY_COLORS: Record<string, CategoryColorSet> = {
    blood: { primary: '#EF4444', gradient: ['#EF4444', '#DC2626'] as const, light: '#FEE2E2' },
    kidney: { primary: '#8B5CF6', gradient: ['#8B5CF6', '#7C3AED'] as const, light: '#EDE9FE' },
    liver: { primary: '#F59E0B', gradient: ['#F59E0B', '#D97706'] as const, light: '#FEF3C7' },
    thyroid: { primary: '#3B82F6', gradient: ['#3B82F6', '#2563EB'] as const, light: '#DBEAFE' },
    glucose: { primary: '#10B981', gradient: ['#10B981', '#059669'] as const, light: '#D1FAE5' },
    lipid: { primary: '#EC4899', gradient: ['#EC4899', '#DB2777'] as const, light: '#FCE7F3' },
};

const LAB_COLORS = {
    glass: 'rgba(255, 255, 255, 0.85)',
    glassBorder: 'rgba(255, 255, 255, 0.6)',
    textPrimary: '#1E293B',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    background: '#F8FAFC',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
};

// ===== LAB TEST DATA =====
interface LabParameter {
    id: string;
    nameAr: string;
    nameEn: string;
    abbr: string;
    unit: string;
    maleRange: [number, number];
    femaleRange: [number, number];
    fastingRequired?: boolean;
}

interface LabCategory {
    id: string;
    nameAr: string;
    nameEn: string;
    abbr: string;
    icon: string;
    color: string;
    description: string;
    fastingRequired: boolean;
    prepInstructions: string[];
    parameters: LabParameter[];
}

const LAB_CATEGORIES: LabCategory[] = [
    {
        id: 'cbc',
        nameAr: 'تحليل الدم الشامل',
        nameEn: 'Complete Blood Count',
        abbr: 'CBC',
        icon: 'water',
        color: 'blood',
        description: 'فحص شامل لمكونات الدم يساعد في تشخيص فقر الدم والالتهابات واضطرابات التخثر',
        fastingRequired: false,
        prepInstructions: ['لا يتطلب صيام', 'يُفضل في الصباح الباكر'],
        parameters: [
            { id: 'wbc', nameAr: 'كريات الدم البيضاء', nameEn: 'White Blood Cells', abbr: 'WBC', unit: 'cells/μL', maleRange: [4500, 11000], femaleRange: [4500, 11000] },
            { id: 'rbc', nameAr: 'كريات الدم الحمراء', nameEn: 'Red Blood Cells', abbr: 'RBC', unit: 'million/μL', maleRange: [4.7, 6.1], femaleRange: [4.2, 5.4] },
            { id: 'hgb', nameAr: 'الهيموغلوبين', nameEn: 'Hemoglobin', abbr: 'Hgb', unit: 'g/dL', maleRange: [13.5, 17.5], femaleRange: [12, 16] },
            { id: 'hct', nameAr: 'الهيماتوكريت', nameEn: 'Hematocrit', abbr: 'HCT', unit: '%', maleRange: [38.8, 50], femaleRange: [34.9, 44.5] },
            { id: 'mcv', nameAr: 'حجم الكرية الوسطي', nameEn: 'Mean Corpuscular Volume', abbr: 'MCV', unit: 'fL', maleRange: [80, 100], femaleRange: [80, 100] },
            { id: 'mch', nameAr: 'هيموغلوبين الكرية', nameEn: 'Mean Corpuscular Hemoglobin', abbr: 'MCH', unit: 'pg', maleRange: [27, 33], femaleRange: [27, 33] },
            { id: 'mchc', nameAr: 'تركيز الهيموغلوبين', nameEn: 'MCHC', abbr: 'MCHC', unit: 'g/dL', maleRange: [32, 36], femaleRange: [32, 36] },
            { id: 'plt', nameAr: 'الصفائح الدموية', nameEn: 'Platelets', abbr: 'PLT', unit: 'K/μL', maleRange: [150, 400], femaleRange: [150, 400] },
            { id: 'neut', nameAr: 'العدلات', nameEn: 'Neutrophils', abbr: 'NEUT', unit: '%', maleRange: [40, 70], femaleRange: [40, 70] },
            { id: 'lymph', nameAr: 'الخلايا اللمفاوية', nameEn: 'Lymphocytes', abbr: 'LYMPH', unit: '%', maleRange: [20, 40], femaleRange: [20, 40] },
        ],
    },
    {
        id: 'rft',
        nameAr: 'وظائف الكلى',
        nameEn: 'Renal Function Tests',
        abbr: 'RFT',
        icon: 'fitness',
        color: 'kidney',
        description: 'تقييم كفاءة الكليتين في تصفية الفضلات والحفاظ على توازن السوائل',
        fastingRequired: false,
        prepInstructions: ['لا يتطلب صيام', 'شرب كمية كافية من الماء'],
        parameters: [
            { id: 'creatinine', nameAr: 'الكرياتينين', nameEn: 'Creatinine', abbr: 'Cr', unit: 'mg/dL', maleRange: [0.7, 1.3], femaleRange: [0.6, 1.1] },
            { id: 'urea', nameAr: 'اليوريا', nameEn: 'Urea', abbr: 'Urea', unit: 'mg/dL', maleRange: [15, 45], femaleRange: [15, 45] },
            { id: 'bun', nameAr: 'نيتروجين اليوريا', nameEn: 'Blood Urea Nitrogen', abbr: 'BUN', unit: 'mg/dL', maleRange: [7, 20], femaleRange: [7, 20] },
            { id: 'uric', nameAr: 'حمض اليوريك', nameEn: 'Uric Acid', abbr: 'UA', unit: 'mg/dL', maleRange: [3.4, 7], femaleRange: [2.4, 6] },
        ],
    },
    {
        id: 'lft',
        nameAr: 'وظائف الكبد',
        nameEn: 'Liver Function Tests',
        abbr: 'LFT',
        icon: 'leaf',
        color: 'liver',
        description: 'تقييم صحة ووظيفة الكبد المسؤول عن إزالة السموم وإنتاج البروتينات',
        fastingRequired: true,
        prepInstructions: ['صيام 8-12 ساعة', 'تجنب الكحول قبل 24 ساعة'],
        parameters: [
            { id: 'alt', nameAr: 'ناقلة الألانين', nameEn: 'Alanine Aminotransferase', abbr: 'ALT/SGPT', unit: 'U/L', maleRange: [7, 56], femaleRange: [7, 45] },
            { id: 'ast', nameAr: 'ناقلة الأسبارتات', nameEn: 'Aspartate Aminotransferase', abbr: 'AST/SGOT', unit: 'U/L', maleRange: [10, 40], femaleRange: [9, 32] },
            { id: 'alp', nameAr: 'الفوسفاتيز القلوي', nameEn: 'Alkaline Phosphatase', abbr: 'ALP', unit: 'U/L', maleRange: [44, 147], femaleRange: [44, 147] },
            { id: 'tbil', nameAr: 'البيليروبين الكلي', nameEn: 'Total Bilirubin', abbr: 'T.Bil', unit: 'mg/dL', maleRange: [0.1, 1.2], femaleRange: [0.1, 1.2] },
            { id: 'dbil', nameAr: 'البيليروبين المباشر', nameEn: 'Direct Bilirubin', abbr: 'D.Bil', unit: 'mg/dL', maleRange: [0, 0.3], femaleRange: [0, 0.3] },
            { id: 'alb', nameAr: 'الألبومين', nameEn: 'Albumin', abbr: 'Alb', unit: 'g/dL', maleRange: [3.5, 5], femaleRange: [3.5, 5] },
            { id: 'tp', nameAr: 'البروتين الكلي', nameEn: 'Total Protein', abbr: 'TP', unit: 'g/dL', maleRange: [6, 8.3], femaleRange: [6, 8.3] },
        ],
    },
    {
        id: 'thyroid',
        nameAr: 'الغدة الدرقية',
        nameEn: 'Thyroid Profile',
        abbr: 'TFT',
        icon: 'pulse',
        color: 'thyroid',
        description: 'تقييم كفاءة الغدة الدرقية في إنتاج الهرمونات المنظمة للأيض',
        fastingRequired: false,
        prepInstructions: ['لا يتطلب صيام', 'يُفضل في الصباح'],
        parameters: [
            { id: 'tsh', nameAr: 'الهرمون المحفز للدرقية', nameEn: 'Thyroid Stimulating Hormone', abbr: 'TSH', unit: 'mIU/L', maleRange: [0.4, 4], femaleRange: [0.4, 4] },
            { id: 'ft3', nameAr: 'ثلاثي يود الثيرونين الحر', nameEn: 'Free Triiodothyronine', abbr: 'FT3', unit: 'pg/mL', maleRange: [2.3, 4.2], femaleRange: [2.3, 4.2] },
            { id: 'ft4', nameAr: 'الثيروكسين الحر', nameEn: 'Free Thyroxine', abbr: 'FT4', unit: 'ng/dL', maleRange: [0.8, 1.8], femaleRange: [0.8, 1.8] },
        ],
    },
    {
        id: 'glucose',
        nameAr: 'سكر الدم',
        nameEn: 'Blood Glucose',
        abbr: 'Glucose',
        icon: 'nutrition',
        color: 'glucose',
        description: 'قياس مستوى السكر في الدم لتشخيص ومتابعة مرض السكري',
        fastingRequired: true,
        prepInstructions: ['صيام 8-12 ساعة', 'تجنب الأكل والشرب ما عدا الماء'],
        parameters: [
            { id: 'fbs', nameAr: 'سكر الدم الصائم', nameEn: 'Fasting Blood Sugar', abbr: 'FBS', unit: 'mg/dL', maleRange: [70, 100], femaleRange: [70, 100], fastingRequired: true },
            { id: 'rbs', nameAr: 'سكر الدم العشوائي', nameEn: 'Random Blood Sugar', abbr: 'RBS', unit: 'mg/dL', maleRange: [70, 140], femaleRange: [70, 140] },
            { id: 'hba1c', nameAr: 'السكر التراكمي', nameEn: 'Glycated Hemoglobin', abbr: 'HbA1c', unit: '%', maleRange: [4, 5.6], femaleRange: [4, 5.6] },
        ],
    },
    {
        id: 'lipid',
        nameAr: 'الدهون',
        nameEn: 'Lipid Profile',
        abbr: 'Lipids',
        icon: 'heart',
        color: 'lipid',
        description: 'قياس مستويات الدهون والكوليسترول لتقييم صحة القلب والأوعية الدموية',
        fastingRequired: true,
        prepInstructions: ['صيام 9-12 ساعة', 'تجنب الوجبات الدسمة قبل يوم'],
        parameters: [
            { id: 'tc', nameAr: 'الكوليسترول الكلي', nameEn: 'Total Cholesterol', abbr: 'TC', unit: 'mg/dL', maleRange: [0, 200], femaleRange: [0, 200] },
            { id: 'hdl', nameAr: 'الكوليسترول الجيد', nameEn: 'HDL Cholesterol', abbr: 'HDL', unit: 'mg/dL', maleRange: [40, 60], femaleRange: [50, 60] },
            { id: 'ldl', nameAr: 'الكوليسترول الضار', nameEn: 'LDL Cholesterol', abbr: 'LDL', unit: 'mg/dL', maleRange: [0, 100], femaleRange: [0, 100] },
            { id: 'tg', nameAr: 'الدهون الثلاثية', nameEn: 'Triglycerides', abbr: 'TG', unit: 'mg/dL', maleRange: [0, 150], femaleRange: [0, 150] },
        ],
    },
];

// ===== MAIN SCREEN =====
const LabScreen = () => {
    const [selectedCategory, setSelectedCategory] = useState<LabCategory | null>(null);
    const [modalVisible, setModalVisible] = useState(false);

    const openCategory = (category: LabCategory) => {
        setSelectedCategory(category);
        setModalVisible(true);
    };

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
                    <View style={styles.headerIcon}>
                        <MaterialCommunityIcons name="flask" size={32} color={Colors.primary} />
                    </View>
                    <Text style={styles.headerTitle}>المختبر الطبي</Text>
                    <Text style={styles.headerSubtitle}>تحليل نتائج الفحوصات المخبرية</Text>
                </View>

                {/* Categories Grid */}
                <View style={styles.categoriesGrid}>
                    {LAB_CATEGORIES.map((category, index) => (
                        <CategoryCard
                            key={category.id}
                            category={category}
                            index={index}
                            onPress={() => openCategory(category)}
                        />
                    ))}
                </View>
            </ScrollView>

            {/* Test Wizard Modal */}
            {selectedCategory && (
                <TestWizardModal
                    category={selectedCategory}
                    visible={modalVisible}
                    onClose={() => setModalVisible(false)}
                />
            )}
        </View>
    );
};

// ===== CATEGORY CARD =====
const CategoryCard = ({ category, index, onPress }: { category: LabCategory; index: number; onPress: () => void }) => {
    const slideAnim = useRef(new Animated.Value(50)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(slideAnim, { toValue: 0, duration: 500, delay: index * 100, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 1, duration: 500, delay: index * 100, useNativeDriver: true }),
        ]).start();
    }, []);

    const colorSet = CATEGORY_COLORS[category.color];

    return (
        <Animated.View style={[styles.cardWrapper, { transform: [{ translateY: slideAnim }], opacity: opacityAnim }]}>
            <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
                <BlurView intensity={50} tint="light" style={styles.categoryCard}>
                    {/* Header with gradient */}
                    <LinearGradient colors={colorSet.gradient} style={styles.cardHeader}>
                        <Ionicons name={category.icon as any} size={28} color="#fff" />
                        <Text style={styles.cardAbbr}>{category.abbr}</Text>
                    </LinearGradient>

                    {/* Content */}
                    <View style={styles.cardBody}>
                        <Text style={styles.cardTitle}>{category.nameAr}</Text>
                        <Text style={styles.cardEnglish}>{category.nameEn}</Text>
                        <Text style={styles.cardDesc} numberOfLines={2}>{category.description}</Text>

                        {/* Meta badges */}
                        <View style={styles.cardMeta}>
                            <View style={[styles.metaBadge, { backgroundColor: colorSet.light }]}>
                                <MaterialCommunityIcons name="test-tube" size={12} color={colorSet.primary} />
                                <Text style={[styles.metaText, { color: colorSet.primary }]}>
                                    {category.parameters.length} معامل
                                </Text>
                            </View>
                            {category.fastingRequired && (
                                <View style={[styles.metaBadge, { backgroundColor: LAB_COLORS.warning + '20' }]}>
                                    <Ionicons name="time" size={12} color={LAB_COLORS.warning} />
                                    <Text style={[styles.metaText, { color: LAB_COLORS.warning }]}>
                                        صيام
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                </BlurView>
            </TouchableOpacity>
        </Animated.View>
    );
};

// ===== TEST WIZARD MODAL =====
const TestWizardModal = ({ category, visible, onClose }: { category: LabCategory; visible: boolean; onClose: () => void }) => {
    const [step, setStep] = useState(0);
    const [patientInfo, setPatientInfo] = useState({ age: '', weight: '', gender: 'male' as 'male' | 'female', isFasting: false });
    const [testValues, setTestValues] = useState<Record<string, string>>({});
    const [results, setResults] = useState<{ id: string; status: 'normal' | 'low' | 'high' }[]>([]);

    const colorSet = CATEGORY_COLORS[category.color];

    const handleNext = () => {
        if (step === 2) {
            // Calculate results
            const newResults = category.parameters.map(param => {
                const value = parseFloat(testValues[param.id] || '0');
                const range = patientInfo.gender === 'male' ? param.maleRange : param.femaleRange;
                let status: 'normal' | 'low' | 'high' = 'normal';
                if (value < range[0]) status = 'low';
                else if (value > range[1]) status = 'high';
                return { id: param.id, status };
            });
            setResults(newResults);
        }
        setStep(s => s + 1);
    };

    const handleBack = () => {
        if (step === 0) {
            onClose();
            setStep(0);
        } else {
            setStep(s => s - 1);
        }
    };

    const resetAndClose = () => {
        setStep(0);
        setPatientInfo({ age: '', weight: '', gender: 'male', isFasting: false });
        setTestValues({});
        setResults([]);
        onClose();
    };

    return (
        <Modal animationType="slide" transparent visible={visible} onRequestClose={resetAndClose}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {/* Header */}
                        <LinearGradient colors={colorSet.gradient} style={styles.modalHeader}>
                            <TouchableOpacity style={styles.modalClose} onPress={resetAndClose}>
                                <Ionicons name="close" size={24} color="#fff" />
                            </TouchableOpacity>
                            <Ionicons name={category.icon as any} size={48} color="rgba(255,255,255,0.3)" style={styles.modalHeaderIcon} />
                            <Text style={styles.modalTitle}>{category.nameAr}</Text>
                            <Text style={styles.modalSubtitle}>{category.abbr}</Text>

                            {/* Step Indicator */}
                            <View style={styles.stepIndicator}>
                                {[0, 1, 2, 3].map(i => (
                                    <View key={i} style={[styles.stepDot, step >= i && styles.stepDotActive]} />
                                ))}
                            </View>
                        </LinearGradient>

                        <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                            {/* Step 0: Info */}
                            {step === 0 && (
                                <View>
                                    <Text style={styles.stepTitle}>معلومات التحليل</Text>
                                    <Text style={styles.infoText}>{category.description}</Text>

                                    <View style={styles.infoCard}>
                                        <View style={styles.infoRow}>
                                            <Ionicons name="flask" size={20} color={colorSet.primary} />
                                            <Text style={styles.infoLabel}>عدد المعاملات</Text>
                                            <Text style={styles.infoValue}>{category.parameters.length}</Text>
                                        </View>
                                        <View style={styles.infoRow}>
                                            <Ionicons name="time" size={20} color={colorSet.primary} />
                                            <Text style={styles.infoLabel}>الصيام</Text>
                                            <Text style={styles.infoValue}>{category.fastingRequired ? 'مطلوب' : 'غير مطلوب'}</Text>
                                        </View>
                                    </View>

                                    <Text style={styles.sectionLabel}>تعليمات التحضير</Text>
                                    {category.prepInstructions.map((inst, i) => (
                                        <View key={i} style={styles.instructionRow}>
                                            <View style={[styles.instructionNumber, { backgroundColor: colorSet.primary }]}>
                                                <Text style={styles.instructionNumberText}>{i + 1}</Text>
                                            </View>
                                            <Text style={styles.instructionText}>{inst}</Text>
                                        </View>
                                    ))}
                                </View>
                            )}

                            {/* Step 1: Patient Info */}
                            {step === 1 && (
                                <View>
                                    <Text style={styles.stepTitle}>بيانات المريض</Text>

                                    <Text style={styles.inputLabel}>العمر (سنة)</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="أدخل العمر"
                                        placeholderTextColor={LAB_COLORS.textMuted}
                                        keyboardType="numeric"
                                        value={patientInfo.age}
                                        onChangeText={t => setPatientInfo({ ...patientInfo, age: t })}
                                    />

                                    <Text style={styles.inputLabel}>الوزن (كغ)</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="أدخل الوزن"
                                        placeholderTextColor={LAB_COLORS.textMuted}
                                        keyboardType="numeric"
                                        value={patientInfo.weight}
                                        onChangeText={t => setPatientInfo({ ...patientInfo, weight: t })}
                                    />

                                    <Text style={styles.inputLabel}>الجنس</Text>
                                    <View style={styles.genderRow}>
                                        <TouchableOpacity
                                            style={[styles.genderBtn, patientInfo.gender === 'male' && { backgroundColor: '#3B82F6' + '20', borderColor: '#3B82F6' }]}
                                            onPress={() => setPatientInfo({ ...patientInfo, gender: 'male' })}
                                        >
                                            <Ionicons name="male" size={24} color={patientInfo.gender === 'male' ? '#3B82F6' : LAB_COLORS.textMuted} />
                                            <Text style={[styles.genderText, patientInfo.gender === 'male' && { color: '#3B82F6' }]}>ذكر</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[styles.genderBtn, patientInfo.gender === 'female' && { backgroundColor: '#EC4899' + '20', borderColor: '#EC4899' }]}
                                            onPress={() => setPatientInfo({ ...patientInfo, gender: 'female' })}
                                        >
                                            <Ionicons name="female" size={24} color={patientInfo.gender === 'female' ? '#EC4899' : LAB_COLORS.textMuted} />
                                            <Text style={[styles.genderText, patientInfo.gender === 'female' && { color: '#EC4899' }]}>أنثى</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {category.fastingRequired && (
                                        <View style={styles.switchRow}>
                                            <Text style={styles.switchLabel}>هل المريض صائم؟</Text>
                                            <Switch
                                                value={patientInfo.isFasting}
                                                onValueChange={v => setPatientInfo({ ...patientInfo, isFasting: v })}
                                                trackColor={{ false: '#E2E8F0', true: colorSet.primary + '50' }}
                                                thumbColor={patientInfo.isFasting ? colorSet.primary : '#94A3B8'}
                                            />
                                        </View>
                                    )}
                                </View>
                            )}

                            {/* Step 2: Test Values */}
                            {step === 2 && (
                                <View>
                                    <Text style={styles.stepTitle}>قيم التحليل</Text>
                                    <Text style={styles.stepSubtitle}>أدخل نتائج الفحص من التقرير المخبري</Text>

                                    {category.parameters.map(param => (
                                        <View key={param.id} style={styles.parameterRow}>
                                            <View style={styles.parameterInfo}>
                                                <Text style={styles.parameterName}>{param.nameAr}</Text>
                                                <Text style={styles.parameterAbbr}>{param.abbr}</Text>
                                            </View>
                                            <View style={styles.parameterInput}>
                                                <TextInput
                                                    style={styles.valueInput}
                                                    placeholder="0"
                                                    placeholderTextColor={LAB_COLORS.textMuted}
                                                    keyboardType="decimal-pad"
                                                    value={testValues[param.id] || ''}
                                                    onChangeText={t => setTestValues({ ...testValues, [param.id]: t })}
                                                />
                                                <Text style={styles.unitText}>{param.unit}</Text>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            )}

                            {/* Step 3: Results */}
                            {step === 3 && (
                                <View>
                                    <Text style={styles.stepTitle}>النتائج</Text>

                                    {category.parameters.map(param => {
                                        const result = results.find(r => r.id === param.id);
                                        const value = parseFloat(testValues[param.id] || '0');
                                        const range = patientInfo.gender === 'male' ? param.maleRange : param.femaleRange;
                                        const status = result?.status || 'normal';
                                        const statusColor = status === 'normal' ? LAB_COLORS.success : status === 'low' ? LAB_COLORS.warning : LAB_COLORS.danger;
                                        const statusText = status === 'normal' ? 'طبيعي' : status === 'low' ? 'منخفض' : 'مرتفع';

                                        return (
                                            <View key={param.id} style={[styles.resultCard, { borderLeftColor: statusColor }]}>
                                                <View style={styles.resultHeader}>
                                                    <Text style={styles.resultName}>{param.nameAr}</Text>
                                                    <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                                                        <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
                                                    </View>
                                                </View>
                                                <View style={styles.resultBody}>
                                                    <Text style={[styles.resultValue, { color: statusColor }]}>{value || '-'}</Text>
                                                    <Text style={styles.resultUnit}>{param.unit}</Text>
                                                </View>
                                                <Text style={styles.resultRange}>المدى الطبيعي: {range[0]} - {range[1]}</Text>
                                            </View>
                                        );
                                    })}
                                </View>
                            )}
                        </ScrollView>

                        {/* Navigation */}
                        <View style={styles.modalFooter}>
                            <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
                                <Ionicons name="arrow-forward" size={20} color={LAB_COLORS.textSecondary} />
                                <Text style={styles.backBtnText}>{step === 0 ? 'إغلاق' : 'السابق'}</Text>
                            </TouchableOpacity>

                            {step < 3 ? (
                                <TouchableOpacity onPress={handleNext}>
                                    <LinearGradient colors={colorSet.gradient} style={styles.nextBtn}>
                                        <Text style={styles.nextBtnText}>التالي</Text>
                                        <Ionicons name="arrow-back" size={20} color="#fff" />
                                    </LinearGradient>
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity onPress={resetAndClose}>
                                    <LinearGradient colors={colorSet.gradient} style={styles.nextBtn}>
                                        <Text style={styles.nextBtnText}>إنهاء</Text>
                                        <Ionicons name="checkmark" size={20} color="#fff" />
                                    </LinearGradient>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

// ===== STYLES =====
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: LAB_COLORS.background },
    scrollView: { flex: 1 },
    content: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 120 },

    header: { alignItems: 'center', marginBottom: 32 },
    headerIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: Colors.primary + '15', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: LAB_COLORS.textPrimary, marginBottom: 8 },
    headerSubtitle: { fontSize: 15, color: LAB_COLORS.textMuted },

    categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    cardWrapper: { width: (width - 52) / 2, marginBottom: 16 },
    categoryCard: { borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: LAB_COLORS.glassBorder },
    cardHeader: { padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    cardAbbr: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    cardBody: { padding: 14 },
    cardTitle: { fontSize: 15, fontWeight: '700', color: LAB_COLORS.textPrimary, textAlign: 'right', marginBottom: 2 },
    cardEnglish: { fontSize: 11, color: LAB_COLORS.textMuted, textAlign: 'right', marginBottom: 6 },
    cardDesc: { fontSize: 12, color: LAB_COLORS.textSecondary, textAlign: 'right', lineHeight: 18, marginBottom: 10 },
    cardMeta: { flexDirection: 'row-reverse', gap: 6 },
    metaBadge: { flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
    metaText: { fontSize: 10, fontWeight: '600' },

    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, flex: 1, maxHeight: '95%' },
    modalHeader: { padding: 20, paddingTop: 24, position: 'relative' },
    modalHeaderIcon: { position: 'absolute', right: 20, top: 20 },
    modalClose: { position: 'absolute', left: 16, top: 16, zIndex: 1, padding: 8 },
    modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff', textAlign: 'right', marginTop: 20 },
    modalSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', textAlign: 'right', marginTop: 4 },
    stepIndicator: { flexDirection: 'row', justifyContent: 'center', marginTop: 16, gap: 8 },
    stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' },
    stepDotActive: { backgroundColor: '#fff', width: 24 },
    modalBody: { flex: 1, padding: 20 },
    modalFooter: { flexDirection: 'row-reverse', justifyContent: 'space-between', padding: 20, borderTopWidth: 1, borderTopColor: '#E2E8F0' },

    stepTitle: { fontSize: 20, fontWeight: 'bold', color: LAB_COLORS.textPrimary, textAlign: 'right', marginBottom: 12 },
    stepSubtitle: { fontSize: 14, color: LAB_COLORS.textMuted, textAlign: 'right', marginBottom: 16 },
    infoText: { fontSize: 15, color: LAB_COLORS.textSecondary, textAlign: 'right', lineHeight: 24, marginBottom: 20 },
    infoCard: { backgroundColor: LAB_COLORS.glass, borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: LAB_COLORS.glassBorder },
    infoRow: { flexDirection: 'row-reverse', alignItems: 'center', paddingVertical: 10, gap: 12 },
    infoLabel: { flex: 1, fontSize: 14, color: LAB_COLORS.textSecondary, textAlign: 'right' },
    infoValue: { fontSize: 14, fontWeight: '600', color: LAB_COLORS.textPrimary },

    sectionLabel: { fontSize: 16, fontWeight: '600', color: LAB_COLORS.textPrimary, textAlign: 'right', marginBottom: 12 },
    instructionRow: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 10, gap: 12 },
    instructionNumber: { width: 24, height: 24, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    instructionNumberText: { fontSize: 12, fontWeight: 'bold', color: '#fff' },
    instructionText: { flex: 1, fontSize: 14, color: LAB_COLORS.textSecondary, textAlign: 'right' },

    inputLabel: { fontSize: 14, fontWeight: '600', color: LAB_COLORS.textSecondary, textAlign: 'right', marginBottom: 8, marginTop: 12 },
    input: { backgroundColor: LAB_COLORS.glass, borderRadius: 14, padding: 14, fontSize: 16, color: LAB_COLORS.textPrimary, textAlign: 'right', borderWidth: 1, borderColor: LAB_COLORS.glassBorder },
    genderRow: { flexDirection: 'row-reverse', gap: 12 },
    genderBtn: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 14, backgroundColor: LAB_COLORS.glass, borderWidth: 2, borderColor: LAB_COLORS.glassBorder, gap: 8 },
    genderText: { fontSize: 16, fontWeight: '600', color: LAB_COLORS.textMuted },
    switchRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, padding: 14, backgroundColor: LAB_COLORS.glass, borderRadius: 14, borderWidth: 1, borderColor: LAB_COLORS.glassBorder },
    switchLabel: { fontSize: 14, fontWeight: '600', color: LAB_COLORS.textSecondary },

    parameterRow: { flexDirection: 'row-reverse', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
    parameterInfo: { flex: 1 },
    parameterName: { fontSize: 14, fontWeight: '600', color: LAB_COLORS.textPrimary, textAlign: 'right' },
    parameterAbbr: { fontSize: 12, color: LAB_COLORS.textMuted, textAlign: 'right' },
    parameterInput: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    valueInput: { width: 80, backgroundColor: LAB_COLORS.glass, borderRadius: 10, padding: 10, fontSize: 16, fontWeight: '600', color: LAB_COLORS.textPrimary, textAlign: 'center', borderWidth: 1, borderColor: LAB_COLORS.glassBorder },
    unitText: { fontSize: 12, color: LAB_COLORS.textMuted, width: 50 },

    resultCard: { backgroundColor: LAB_COLORS.glass, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: LAB_COLORS.glassBorder, borderLeftWidth: 4 },
    resultHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
    resultName: { fontSize: 15, fontWeight: '600', color: LAB_COLORS.textPrimary },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    statusText: { fontSize: 12, fontWeight: '600' },
    resultBody: { flexDirection: 'row-reverse', alignItems: 'baseline', gap: 6, marginBottom: 4 },
    resultValue: { fontSize: 28, fontWeight: 'bold' },
    resultUnit: { fontSize: 14, color: LAB_COLORS.textMuted },
    resultRange: { fontSize: 12, color: LAB_COLORS.textMuted, textAlign: 'right' },

    backBtn: { flexDirection: 'row-reverse', alignItems: 'center', padding: 14, gap: 8 },
    backBtnText: { fontSize: 16, color: LAB_COLORS.textSecondary },
    nextBtn: { flexDirection: 'row-reverse', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 14, gap: 8 },
    nextBtnText: { fontSize: 16, fontWeight: '600', color: '#fff' },
});

export default LabScreen;
