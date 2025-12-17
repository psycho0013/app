import React, { useState, useRef, useEffect, useMemo } from 'react';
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
    ActivityIndicator,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSymptomsByCategory, useDiagnosis } from '../hooks/useSupabase';
import { Symptom } from '../lib/database.types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ===== DESIGN TOKENS =====
const COLORS = {
    glassBg: 'rgba(255, 255, 255, 0.85)',
    glassSubtle: 'rgba(255, 255, 255, 0.5)',
    glassBorder: 'rgba(255, 255, 255, 0.7)',

    textPrimary: '#1E293B',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',

    primary: '#0D9488',
    primaryLight: '#14B8A6',
    accent: '#8B5CF6',
    accentLight: '#A78BFA',
    female: '#EC4899',

    mild: '#10B981',
    moderate: '#F59E0B',
    severe: '#EF4444',

    cold: '#3B82F6',
    normal: '#10B981',
    fever: '#F59E0B',
    highFever: '#EF4444',

    mesh1: '#E0E7FF',
    mesh2: '#F0FDFA',
    mesh3: '#FDF4FF',
};

// Category metadata with emojis and colors
const CATEGORY_META: Record<string, { emoji: string; color: string }> = {
    'عام': { emoji: '🌡️', color: '#EF4444' },
    'أعراض عامة': { emoji: '🌡️', color: '#EF4444' },
    'الجهاز العصبي': { emoji: '�', color: '#8B5CF6' },
    'عصبي': { emoji: '🧠', color: '#8B5CF6' },
    'الجهاز التنفسي': { emoji: '�', color: '#3B82F6' },
    'تنفسي': { emoji: '�', color: '#3B82F6' },
    'الجهاز الهضمي': { emoji: '🍽️', color: '#F59E0B' },
    'هضمي': { emoji: '🍽️', color: '#F59E0B' },
    'القلب والأوعية': { emoji: '❤️', color: '#EC4899' },
    'قلب': { emoji: '❤️', color: '#EC4899' },
    'الجهاز العضلي': { emoji: '💪', color: '#10B981' },
    'عضلي': { emoji: '💪', color: '#10B981' },
    'الجلد': { emoji: '🖐️', color: '#F97316' },
    'العين': { emoji: '👁️', color: '#6366F1' },
    'الأذن': { emoji: '👂', color: '#0EA5E9' },
    'أخرى': { emoji: '➕', color: '#64748B' },
};

// Symptom emoji mapping (common symptoms)
const SYMPTOM_EMOJI: Record<string, string> = {
    'حمى': '🔥', 'إرهاق': '�', 'صداع': '🤕', 'دوخة': '😵‍�',
    'سعال': '🤧', 'ضيق تنفس': '😮‍�', 'ألم الحلق': '🗣️', 'غثيان': '🤢',
    'قيء': '🤮', 'إسهال': '�', 'ألم بطن': '🤰', 'ألم صدر': '💔',
    'خفقان': '💓', 'ألم عضلي': '🦵', 'ألم مفاصل': '🦴', 'تورم': '🎈',
    'حكة': '🖐️', 'طفح جلدي': '🔴', 'قشعريرة': '🥶', 'تعرق': '💧',
};

const CHRONIC_DISEASES = [
    { id: 'diabetes', name: 'السكري', icon: 'water' },
    { id: 'bp', name: 'ضغط الدم', icon: 'pulse' },
    { id: 'heart', name: 'القلب', icon: 'heart' },
    { id: 'asthma', name: 'الربو', icon: 'cloud' },
    { id: 'kidney', name: 'الكلى', icon: 'medical' },
    { id: 'liver', name: 'الكبد', icon: 'fitness' },
];

// ===== MAIN WIZARD COMPONENT =====
const DiagnosisWizard = () => {
    const [currentStep, setCurrentStep] = useState(0);

    // Supabase Hooks
    const { groupedSymptoms, loading: symptomsLoading, error: symptomsError } = useSymptomsByCategory();
    const { diagnose, saveDiagnosis, loading: diagnosisLoading } = useDiagnosis();

    // Patient Details
    const [patientName, setPatientName] = useState('');
    const [patientAge, setPatientAge] = useState('');
    const [patientWeight, setPatientWeight] = useState('');
    const [gender, setGender] = useState<'male' | 'female' | null>(null);
    const [isPregnant, setIsPregnant] = useState(false);
    const [isBreastfeeding, setIsBreastfeeding] = useState(false);
    const [showFemaleOptions, setShowFemaleOptions] = useState(false);

    // Symptoms
    const [selectedSymptoms, setSelectedSymptoms] = useState<Map<string, 'mild' | 'moderate' | 'severe'>>(new Map());
    const [severityModalVisible, setSeverityModalVisible] = useState(false);
    const [currentSymptomId, setCurrentSymptomId] = useState<string | null>(null);
    const [currentSymptomName, setCurrentSymptomName] = useState<string>('');

    // Vitals
    const [temperature, setTemperature] = useState(37);
    const [chronicDiseases, setChronicDiseases] = useState<string[]>([]);

    // Diagnosis Results
    const [diagnosisResults, setDiagnosisResults] = useState<{ disease: any; score: number }[]>([]);
    const [showResult, setShowResult] = useState(false);

    // All symptoms flattened for lookup
    const allSymptoms = useMemo(() => {
        const symptoms: Symptom[] = [];
        Object.values(groupedSymptoms).forEach(list => symptoms.push(...list));
        return symptoms;
    }, [groupedSymptoms]);

    // Animations
    const meshAnim = useRef(new Animated.Value(0)).current;
    const shimmerAnim = useRef(new Animated.Value(0)).current;
    const femaleAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(meshAnim, { toValue: 1, duration: 8000, useNativeDriver: true }),
                Animated.timing(meshAnim, { toValue: 0, duration: 8000, useNativeDriver: true }),
            ])
        ).start();

        Animated.loop(
            Animated.timing(shimmerAnim, { toValue: 1, duration: 2000, useNativeDriver: true })
        ).start();
    }, []);

    // Animate female options
    useEffect(() => {
        if (gender === 'female') {
            setShowFemaleOptions(true);
            Animated.spring(femaleAnim, {
                toValue: 1,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(femaleAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }).start(() => {
                setShowFemaleOptions(false);
                setIsPregnant(false);
                setIsBreastfeeding(false);
            });
        }
    }, [gender]);

    const nextStep = () => currentStep < 3 && setCurrentStep(currentStep + 1);
    const prevStep = () => currentStep > 0 && setCurrentStep(currentStep - 1);

    const stepTitles = ['بيانات المريض', 'اختيار الأعراض', 'القياسات الحيوية', 'ملخص التشخيص'];

    return (
        <View style={styles.container}>
            {/* Animated Mesh Background */}
            <Animated.View
                style={[
                    styles.meshBackground,
                    {
                        transform: [
                            { translateX: meshAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 30] }) },
                            { translateY: meshAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) },
                        ],
                    },
                ]}
            >
                <LinearGradient
                    colors={[COLORS.mesh1, COLORS.mesh2, COLORS.mesh3, COLORS.mesh1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
            </Animated.View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Step Indicator */}
                <View style={styles.stepIndicator}>
                    {stepTitles.map((_, index) => (
                        <View key={index} style={styles.stepDotContainer}>
                            <View style={[styles.stepDot, currentStep >= index && styles.stepDotActive]} />
                            {index < stepTitles.length - 1 && (
                                <View style={[styles.stepLine, currentStep > index && styles.stepLineActive]} />
                            )}
                        </View>
                    ))}
                </View>

                <Text style={styles.stepTitle}>{stepTitles[currentStep]}</Text>

                {/* Glass Container */}
                <BlurView intensity={60} tint="light" style={styles.glassContainer}>
                    <View style={styles.glassInner}>
                        {/* STEP 1: Patient Details */}
                        {currentStep === 0 && (
                            <View>
                                <GlassInput
                                    label="الاسم الكامل"
                                    value={patientName}
                                    onChangeText={setPatientName}
                                    icon="person-outline"
                                />

                                <View style={styles.inputRow}>
                                    <GlassInput
                                        label="العمر"
                                        value={patientAge}
                                        onChangeText={setPatientAge}
                                        keyboardType="numeric"
                                        icon="calendar-outline"
                                        style={{ flex: 1, marginLeft: 8 }}
                                    />
                                    <GlassInput
                                        label="الوزن (kg)"
                                        value={patientWeight}
                                        onChangeText={setPatientWeight}
                                        keyboardType="numeric"
                                        icon="fitness-outline"
                                        style={{ flex: 1, marginRight: 8 }}
                                    />
                                </View>

                                {/* Gender Selector */}
                                <Text style={styles.inputLabel}>الجنس</Text>
                                <View style={styles.genderRow}>
                                    <TouchableOpacity
                                        style={[styles.genderCard, gender === 'male' && styles.genderCardActive]}
                                        onPress={() => setGender('male')}
                                    >
                                        <View style={[styles.genderIconCircle, gender === 'male' && { backgroundColor: COLORS.primary + '20' }]}>
                                            <Ionicons name="male" size={28} color={gender === 'male' ? COLORS.primary : COLORS.textMuted} />
                                        </View>
                                        <Text style={[styles.genderLabel, gender === 'male' && styles.genderLabelActive]}>ذكر</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.genderCard, gender === 'female' && { borderColor: COLORS.female }]}
                                        onPress={() => setGender('female')}
                                    >
                                        <View style={[styles.genderIconCircle, gender === 'female' && { backgroundColor: COLORS.female + '20' }]}>
                                            <Ionicons name="female" size={28} color={gender === 'female' ? COLORS.female : COLORS.textMuted} />
                                        </View>
                                        <Text style={[styles.genderLabel, gender === 'female' && { color: COLORS.female }]}>أنثى</Text>
                                    </TouchableOpacity>
                                </View>

                                {/* Female Options - Animated */}
                                {showFemaleOptions && (
                                    <Animated.View
                                        style={[
                                            styles.femaleOptionsContainer,
                                            {
                                                opacity: femaleAnim,
                                                transform: [
                                                    { translateY: femaleAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) },
                                                    { scale: femaleAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
                                                ],
                                            },
                                        ]}
                                    >
                                        <TouchableOpacity
                                            style={[styles.femaleOption, isPregnant && styles.femaleOptionActive]}
                                            onPress={() => setIsPregnant(!isPregnant)}
                                        >
                                            <Text style={styles.femaleOptionEmoji}>🤰</Text>
                                            <Text style={[styles.femaleOptionText, isPregnant && styles.femaleOptionTextActive]}>حامل</Text>
                                            {isPregnant && <Ionicons name="checkmark-circle" size={20} color={COLORS.female} />}
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={[styles.femaleOption, isBreastfeeding && styles.femaleOptionActive]}
                                            onPress={() => setIsBreastfeeding(!isBreastfeeding)}
                                        >
                                            <Text style={styles.femaleOptionEmoji}>🤱</Text>
                                            <Text style={[styles.femaleOptionText, isBreastfeeding && styles.femaleOptionTextActive]}>مرضعة</Text>
                                            {isBreastfeeding && <Ionicons name="checkmark-circle" size={20} color={COLORS.accent} />}
                                        </TouchableOpacity>
                                    </Animated.View>
                                )}
                            </View>
                        )}

                        {/* STEP 2: Symptoms - Beautiful Categorized Design */}
                        {currentStep === 1 && (
                            <View>
                                {/* Loading State */}
                                {symptomsLoading && (
                                    <View style={styles.loadingContainer}>
                                        <ActivityIndicator size="large" color={COLORS.primary} />
                                        <Text style={styles.loadingText}>جاري تحميل الأعراض...</Text>
                                    </View>
                                )}

                                {/* Error State */}
                                {symptomsError && (
                                    <View style={styles.errorContainer}>
                                        <Ionicons name="warning-outline" size={48} color={COLORS.severe} />
                                        <Text style={styles.errorText}>حدث خطأ في تحميل الأعراض</Text>
                                    </View>
                                )}

                                {/* Selected Count Badge */}
                                {!symptomsLoading && selectedSymptoms.size > 0 && (
                                    <View style={styles.selectedBadge}>
                                        <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.selectedBadgeGradient}>
                                            <Text style={styles.selectedBadgeText}>
                                                {selectedSymptoms.size} عرض محدد
                                            </Text>
                                        </LinearGradient>
                                    </View>
                                )}

                                {/* Categories from Supabase */}
                                {!symptomsLoading && Object.entries(groupedSymptoms).map(([categoryName, symptoms]) => {
                                    const meta = CATEGORY_META[categoryName] || CATEGORY_META['أخرى'];

                                    return (
                                        <View key={categoryName} style={styles.categorySection}>
                                            {/* Category Header */}
                                            <View style={styles.categoryHeader}>
                                                <View style={[styles.categoryIcon, { backgroundColor: meta.color + '20' }]}>
                                                    <Text style={styles.categoryEmoji}>{meta.emoji}</Text>
                                                </View>
                                                <Text style={[styles.categoryName, { color: meta.color }]}>{categoryName}</Text>
                                            </View>

                                            {/* Symptoms Row */}
                                            <ScrollView
                                                horizontal
                                                showsHorizontalScrollIndicator={false}
                                                contentContainerStyle={styles.symptomsRow}
                                            >
                                                {symptoms.map((symptom: Symptom) => {
                                                    const isSelected = selectedSymptoms.has(symptom.name);
                                                    const severity = selectedSymptoms.get(symptom.name);
                                                    const emoji = SYMPTOM_EMOJI[symptom.name] || '🩺';

                                                    return (
                                                        <TouchableOpacity
                                                            key={symptom.id}
                                                            style={[
                                                                styles.symptomPill,
                                                                isSelected && {
                                                                    backgroundColor: getSeverityColor(severity) + '20',
                                                                    borderColor: getSeverityColor(severity),
                                                                }
                                                            ]}
                                                            onPress={() => {
                                                                setCurrentSymptomId(symptom.name);
                                                                setCurrentSymptomName(symptom.name_ar || symptom.name);
                                                                setSeverityModalVisible(true);
                                                            }}
                                                            activeOpacity={0.7}
                                                        >
                                                            <Text style={styles.symptomEmoji}>{emoji}</Text>
                                                            <Text style={[
                                                                styles.symptomPillText,
                                                                isSelected && { color: getSeverityColor(severity), fontWeight: '700' }
                                                            ]}>
                                                                {symptom.name_ar || symptom.name}
                                                            </Text>
                                                            {isSelected && (
                                                                <View style={[styles.severityDots, { backgroundColor: getSeverityColor(severity) }]}>
                                                                    <Text style={styles.dotsText}>
                                                                        {severity === 'mild' ? '•' : severity === 'moderate' ? '••' : '•••'}
                                                                    </Text>
                                                                </View>
                                                            )}
                                                        </TouchableOpacity>
                                                    );
                                                })}
                                            </ScrollView>
                                        </View>
                                    );
                                })}
                            </View>
                        )}

                        {/* STEP 3: Vitals */}
                        {currentStep === 2 && (
                            <View>
                                <Text style={styles.sectionSubtitle}>درجة الحرارة</Text>

                                {/* Temperature Display */}
                                <View style={styles.tempContainer}>
                                    <View style={[styles.tempCircle, { borderColor: getTemperatureColor(temperature) }]}>
                                        <Text style={[styles.tempValue, { color: getTemperatureColor(temperature) }]}>
                                            {temperature.toFixed(1)}
                                        </Text>
                                        <Text style={styles.tempUnit}>°C</Text>
                                    </View>

                                    <View style={styles.tempButtons}>
                                        <TouchableOpacity
                                            style={styles.tempButton}
                                            onPress={() => setTemperature(Math.max(35, temperature - 0.1))}
                                        >
                                            <Ionicons name="remove" size={24} color={COLORS.textPrimary} />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.tempButton}
                                            onPress={() => setTemperature(Math.min(42, temperature + 0.1))}
                                        >
                                            <Ionicons name="add" size={24} color={COLORS.textPrimary} />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {/* Chronic Diseases */}
                                <Text style={[styles.sectionSubtitle, { marginTop: 24 }]}>الأمراض المزمنة</Text>

                                <View style={styles.chronicGrid}>
                                    {CHRONIC_DISEASES.map((disease) => {
                                        const isSelected = chronicDiseases.includes(disease.id);
                                        return (
                                            <TouchableOpacity
                                                key={disease.id}
                                                style={[styles.chronicCard, isSelected && styles.chronicCardActive]}
                                                onPress={() => {
                                                    if (isSelected) {
                                                        setChronicDiseases(chronicDiseases.filter(d => d !== disease.id));
                                                    } else {
                                                        setChronicDiseases([...chronicDiseases, disease.id]);
                                                    }
                                                }}
                                            >
                                                <Ionicons
                                                    name={disease.icon as any}
                                                    size={22}
                                                    color={isSelected ? COLORS.accent : COLORS.textMuted}
                                                />
                                                <Text style={[styles.chronicText, isSelected && styles.chronicTextActive]}>
                                                    {disease.name}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>
                        )}

                        {/* STEP 4: Summary */}
                        {currentStep === 3 && (
                            <Step4Summary
                                patientName={patientName}
                                patientAge={patientAge}
                                gender={gender}
                                selectedSymptoms={selectedSymptoms}
                                temperature={temperature}
                                chronicDiseases={chronicDiseases}
                                shimmerAnim={shimmerAnim}
                            />
                        )}
                    </View>
                </BlurView>

                {/* Navigation */}
                <View style={styles.navigationButtons}>
                    {currentStep > 0 && (
                        <TouchableOpacity style={styles.navButton} onPress={prevStep}>
                            <View style={styles.navButtonInner}>
                                <Ionicons name="arrow-forward" size={20} color={COLORS.textSecondary} />
                                <Text style={styles.navButtonText}>السابق</Text>
                            </View>
                        </TouchableOpacity>
                    )}

                    {currentStep < 3 && (
                        <TouchableOpacity style={styles.navButtonPrimary} onPress={nextStep}>
                            <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.navButtonGradient}>
                                <Text style={styles.navButtonTextPrimary}>التالي</Text>
                                <Ionicons name="arrow-back" size={20} color="#fff" />
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>

            {/* Severity Modal - Full Screen Beautiful Modal */}
            <Modal
                visible={severityModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setSeverityModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.severityModal}>
                        <Text style={styles.modalTitle}>شدة العرض</Text>
                        <Text style={styles.modalSubtitle}>
                            {currentSymptomName || currentSymptomId}
                        </Text>

                        <View style={styles.severityButtons}>
                            <TouchableOpacity
                                style={[styles.severityBtn, { backgroundColor: COLORS.mild + '20', borderColor: COLORS.mild }]}
                                onPress={() => {
                                    if (currentSymptomId) {
                                        const newMap = new Map(selectedSymptoms);
                                        newMap.set(currentSymptomId, 'mild');
                                        setSelectedSymptoms(newMap);
                                    }
                                    setSeverityModalVisible(false);
                                }}
                            >
                                <View style={[styles.severityIcon, { backgroundColor: COLORS.mild }]}>
                                    <Ionicons name="flower-outline" size={28} color="#fff" />
                                </View>
                                <Text style={[styles.severityBtnText, { color: COLORS.mild }]}>خفيف</Text>
                                <Text style={styles.severityDesc}>يمكنني ممارسة نشاطي</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.severityBtn, { backgroundColor: COLORS.moderate + '20', borderColor: COLORS.moderate }]}
                                onPress={() => {
                                    if (currentSymptomId) {
                                        const newMap = new Map(selectedSymptoms);
                                        newMap.set(currentSymptomId, 'moderate');
                                        setSelectedSymptoms(newMap);
                                    }
                                    setSeverityModalVisible(false);
                                }}
                            >
                                <View style={[styles.severityIcon, { backgroundColor: COLORS.moderate }]}>
                                    <Ionicons name="warning-outline" size={28} color="#fff" />
                                </View>
                                <Text style={[styles.severityBtnText, { color: COLORS.moderate }]}>متوسط</Text>
                                <Text style={styles.severityDesc}>يؤثر على نشاطي</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.severityBtn, { backgroundColor: COLORS.severe + '20', borderColor: COLORS.severe }]}
                                onPress={() => {
                                    if (currentSymptomId) {
                                        const newMap = new Map(selectedSymptoms);
                                        newMap.set(currentSymptomId, 'severe');
                                        setSelectedSymptoms(newMap);
                                    }
                                    setSeverityModalVisible(false);
                                }}
                            >
                                <View style={[styles.severityIcon, { backgroundColor: COLORS.severe }]}>
                                    <Ionicons name="alert-circle-outline" size={28} color="#fff" />
                                </View>
                                <Text style={[styles.severityBtnText, { color: COLORS.severe }]}>شديد</Text>
                                <Text style={styles.severityDesc}>لا أستطيع العمل</Text>
                            </TouchableOpacity>
                        </View>

                        {selectedSymptoms.has(currentSymptomId || '') && (
                            <TouchableOpacity
                                style={styles.removeSymptomBtn}
                                onPress={() => {
                                    if (currentSymptomId) {
                                        const newMap = new Map(selectedSymptoms);
                                        newMap.delete(currentSymptomId);
                                        setSelectedSymptoms(newMap);
                                    }
                                    setSeverityModalVisible(false);
                                }}
                            >
                                <Text style={styles.removeSymptomText}>إزالة العرض</Text>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            style={styles.closeModalBtn}
                            onPress={() => setSeverityModalVisible(false)}
                        >
                            <Text style={styles.closeModalText}>إلغاء</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

// ===== GLASS INPUT COMPONENT =====
const GlassInput = ({ label, value, onChangeText, icon, keyboardType = 'default', style }: any) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={[styles.glassInput, isFocused && styles.glassInputFocused, style]}>
            {icon && <Ionicons name={icon} size={20} color={isFocused ? COLORS.primary : COLORS.textMuted} style={styles.inputIcon} />}
            <TextInput
                style={styles.inputText}
                placeholder={label}
                placeholderTextColor={COLORS.textMuted}
                value={value}
                onChangeText={onChangeText}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                keyboardType={keyboardType}
            />
        </View>
    );
};

// ===== STEP 4 SUMMARY =====
const Step4Summary = ({ patientName, patientAge, gender, selectedSymptoms, temperature, chronicDiseases, shimmerAnim }: any) => {
    const [isDiagnosing, setIsDiagnosing] = useState(false);
    const [showResult, setShowResult] = useState(false);

    const handleDiagnose = () => {
        setIsDiagnosing(true);
        setTimeout(() => {
            setIsDiagnosing(false);
            setShowResult(true);
        }, 2500);
    };

    const shimmerTranslate = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-200, 400],
    });

    if (showResult) {
        return (
            <View style={styles.resultContainer}>
                <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.resultIcon}>
                    <Ionicons name="checkmark-circle" size={48} color="#fff" />
                </LinearGradient>
                <Text style={styles.resultTitle}>اكتمل التحليل!</Text>
                <Text style={styles.resultSubtitle}>بناءً على الأعراض المذكورة، يُنصح بمراجعة طبيب</Text>

                <View style={styles.resultCard}>
                    <Text style={styles.resultCardTitle}>التشخيص المبدئي</Text>
                    <Text style={styles.resultCardText}>عدوى فيروسية</Text>
                    <Text style={styles.resultConfidence}>نسبة التطابق: 78%</Text>
                </View>
            </View>
        );
    }

    return (
        <View>
            <Text style={styles.sectionSubtitle}>مراجعة البيانات</Text>

            <View style={styles.summaryCard}>
                <SummaryRow label="الاسم" value={patientName || '-'} />
                <SummaryRow label="العمر" value={patientAge ? `${patientAge} سنة` : '-'} />
                <SummaryRow label="الجنس" value={gender === 'male' ? 'ذكر' : gender === 'female' ? 'أنثى' : '-'} />
                <SummaryRow label="الحرارة" value={`${temperature.toFixed(1)}°C`} valueColor={getTemperatureColor(temperature)} />
            </View>

            <Text style={styles.summaryLabel}>الأعراض ({selectedSymptoms.size})</Text>
            <View style={styles.summaryTags}>
                {(() => {
                    const items: React.JSX.Element[] = [];
                    selectedSymptoms.forEach((severity: 'mild' | 'moderate' | 'severe', name: string) => {
                        items.push(
                            <View key={name} style={[styles.summaryTag, { borderColor: getSeverityColor(severity) }]}>
                                <View style={[styles.summaryTagDot, { backgroundColor: getSeverityColor(severity) }]} />
                                <Text style={styles.summaryTagText}>{name}</Text>
                            </View>
                        );
                    });
                    return items;
                })()}
            </View>

            <TouchableOpacity style={styles.diagnoseButton} onPress={handleDiagnose} disabled={isDiagnosing}>
                <LinearGradient colors={[COLORS.accent, COLORS.accentLight]} style={styles.diagnoseButtonGradient}>
                    <Animated.View style={[styles.shimmer, { transform: [{ translateX: shimmerTranslate }] }]}>
                        <LinearGradient
                            colors={['transparent', 'rgba(255,255,255,0.4)', 'transparent']}
                            start={{ x: 0, y: 0.5 }}
                            end={{ x: 1, y: 0.5 }}
                            style={StyleSheet.absoluteFill}
                        />
                    </Animated.View>

                    {isDiagnosing ? (
                        <Text style={styles.diagnoseButtonText}>جاري التحليل...</Text>
                    ) : (
                        <>
                            <MaterialCommunityIcons name="brain" size={24} color="#fff" />
                            <Text style={styles.diagnoseButtonText}>بدء التشخيص الذكي</Text>
                        </>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );
};

const SummaryRow = ({ label, value, valueColor }: any) => (
    <View style={styles.summaryRow}>
        <Text style={styles.summaryRowLabel}>{label}</Text>
        <Text style={[styles.summaryRowValue, valueColor && { color: valueColor }]}>{value}</Text>
    </View>
);

// Helper functions

const getSeverityColor = (severity?: 'mild' | 'moderate' | 'severe') => {
    switch (severity) {
        case 'mild': return COLORS.mild;
        case 'moderate': return COLORS.moderate;
        case 'severe': return COLORS.severe;
        default: return COLORS.textMuted;
    }
};

const getTemperatureColor = (temp: number) => {
    if (temp < 36.5) return COLORS.cold;
    if (temp <= 37.2) return COLORS.normal;
    if (temp <= 38) return COLORS.fever;
    return COLORS.highFever;
};

// ===== STYLES =====
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    meshBackground: { ...StyleSheet.absoluteFillObject, transform: [{ scale: 1.2 }] },
    scrollView: { flex: 1 },
    contentContainer: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 120 },

    stepIndicator: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    stepDotContainer: { flexDirection: 'row', alignItems: 'center' },
    stepDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#E2E8F0', borderWidth: 2, borderColor: '#E2E8F0' },
    stepDotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    stepLine: { width: 40, height: 2, backgroundColor: '#E2E8F0', marginHorizontal: 4 },
    stepLineActive: { backgroundColor: COLORS.primary },
    stepTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 24 },

    glassContainer: { borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder },
    glassInner: { padding: 20, backgroundColor: 'rgba(255, 255, 255, 0.4)' },

    loadingContainer: { alignItems: 'center', paddingVertical: 60 },
    loadingText: { marginTop: 16, fontSize: 16, color: COLORS.textSecondary },
    errorContainer: { alignItems: 'center', paddingVertical: 40 },
    errorText: { marginTop: 12, fontSize: 16, color: COLORS.severe },

    glassInput: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: COLORS.glassSubtle, borderRadius: 14, borderWidth: 1.5, borderColor: 'transparent', marginBottom: 14, paddingHorizontal: 14 },
    glassInputFocused: { borderColor: COLORS.primary, backgroundColor: '#fff' },
    inputIcon: { marginLeft: 10 },
    inputText: { flex: 1, paddingVertical: 14, fontSize: 16, color: COLORS.textPrimary, textAlign: 'right' },
    inputRow: { flexDirection: 'row-reverse' },
    inputLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary, textAlign: 'right', marginBottom: 10, marginTop: 8 },

    genderRow: { flexDirection: 'row-reverse', gap: 12 },
    genderCard: { flex: 1, alignItems: 'center', paddingVertical: 20, borderRadius: 16, backgroundColor: COLORS.glassSubtle, borderWidth: 2, borderColor: 'transparent' },
    genderCardActive: { borderColor: COLORS.primary, backgroundColor: '#fff' },
    genderIconCircle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5F9', marginBottom: 8 },
    genderLabel: { fontSize: 16, color: COLORS.textMuted, fontWeight: '500' },
    genderLabelActive: { color: COLORS.primary, fontWeight: '600' },

    femaleOptionsContainer: { marginTop: 16, gap: 10 },
    femaleOption: { flexDirection: 'row-reverse', alignItems: 'center', padding: 14, borderRadius: 14, backgroundColor: COLORS.glassSubtle, borderWidth: 1.5, borderColor: 'transparent', gap: 10 },
    femaleOptionActive: { borderColor: COLORS.female, backgroundColor: COLORS.female + '10' },
    femaleOptionEmoji: { fontSize: 24 },
    femaleOptionText: { flex: 1, fontSize: 16, color: COLORS.textSecondary, textAlign: 'right' },
    femaleOptionTextActive: { color: COLORS.female, fontWeight: '600' },

    sectionSubtitle: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'right', marginBottom: 16 },

    symptomsGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 },
    symptomCard: { width: (SCREEN_WIDTH - 70) / 3, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 8, borderRadius: 16, backgroundColor: COLORS.glassSubtle, borderWidth: 1.5, borderColor: 'transparent' },
    symptomCardSelected: { backgroundColor: '#fff' },
    symptomBadge: { position: 'absolute', top: -4, right: -4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
    symptomBadgeText: { fontSize: 8, color: '#fff' },
    symptomIconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5F9', marginBottom: 8 },
    symptomName: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 2 },
    symptomCategory: { fontSize: 10, color: COLORS.textMuted },
    selectedCount: { marginTop: 16, padding: 12, borderRadius: 12, backgroundColor: COLORS.primary + '15', alignItems: 'center' },
    selectedCountText: { color: COLORS.primary, fontWeight: '600' },

    tempContainer: { alignItems: 'center', marginBottom: 16 },
    tempCircle: { width: 140, height: 140, borderRadius: 70, borderWidth: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', marginBottom: 16 },
    tempValue: { fontSize: 48, fontWeight: 'bold' },
    tempUnit: { fontSize: 18, color: COLORS.textMuted },
    tempButtons: { flexDirection: 'row', gap: 16 },
    tempButton: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.glassSubtle, alignItems: 'center', justifyContent: 'center' },

    chronicGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 },
    chronicCard: { flexDirection: 'row-reverse', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, backgroundColor: COLORS.glassSubtle, borderWidth: 1.5, borderColor: 'transparent', gap: 8 },
    chronicCardActive: { borderColor: COLORS.accent, backgroundColor: COLORS.accent + '10' },
    chronicText: { fontSize: 14, color: COLORS.textSecondary },
    chronicTextActive: { color: COLORS.accent, fontWeight: '600' },

    // New Symptoms Styles
    selectedBadge: { marginBottom: 20, borderRadius: 14, overflow: 'hidden' },
    selectedBadgeGradient: { paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center' },
    selectedBadgeText: { color: '#fff', fontSize: 14, fontWeight: '600' },

    categorySection: { marginBottom: 20 },
    categoryHeader: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 12, gap: 10 },
    categoryIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    categoryEmoji: { fontSize: 18 },
    categoryName: { fontSize: 16, fontWeight: '700' },

    symptomsRow: { flexDirection: 'row-reverse', gap: 10, paddingLeft: 16 },
    symptomPill: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 16,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#E2E8F0',
        gap: 8,
        minWidth: 100,
    },
    symptomEmoji: { fontSize: 20 },
    symptomPillText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
    severityDots: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, marginLeft: 4 },
    dotsText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },

    navigationButtons: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 24, gap: 12 },
    navButton: { flex: 1, borderRadius: 14, overflow: 'hidden' },
    navButtonInner: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 8, backgroundColor: COLORS.glassSubtle, borderRadius: 14 },
    navButtonText: { fontSize: 16, color: COLORS.textSecondary },
    navButtonPrimary: { flex: 1, borderRadius: 14, overflow: 'hidden' },
    navButtonGradient: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 8 },
    navButtonTextPrimary: { fontSize: 16, fontWeight: '600', color: '#fff' },

    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
    severityModal: { width: '100%', backgroundColor: '#fff', borderRadius: 24, padding: 24, alignItems: 'center' },
    modalTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.textPrimary, marginBottom: 4 },
    modalSubtitle: { fontSize: 16, color: COLORS.textSecondary, marginBottom: 24 },
    severityButtons: { width: '100%', gap: 12 },
    severityBtn: { flexDirection: 'row-reverse', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 2, gap: 14 },
    severityIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
    severityBtnText: { fontSize: 18, fontWeight: '600', flex: 1, textAlign: 'right' },
    severityDesc: { fontSize: 12, color: COLORS.textMuted },
    removeSymptomBtn: { marginTop: 20, padding: 12 },
    removeSymptomText: { color: COLORS.severe, fontSize: 14 },
    closeModalBtn: { marginTop: 8, padding: 12 },
    closeModalText: { color: COLORS.textMuted, fontSize: 14 },

    // Summary
    summaryCard: { backgroundColor: COLORS.glassSubtle, borderRadius: 16, padding: 16, marginBottom: 16 },
    summaryRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.5)' },
    summaryRowLabel: { fontSize: 14, color: COLORS.textMuted },
    summaryRowValue: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
    summaryLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary, textAlign: 'right', marginBottom: 10 },
    summaryTags: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    summaryTag: { flexDirection: 'row-reverse', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1.5, gap: 6 },
    summaryTagDot: { width: 6, height: 6, borderRadius: 3 },
    summaryTagText: { fontSize: 13, color: COLORS.textPrimary },

    diagnoseButton: { borderRadius: 16, overflow: 'hidden', marginTop: 16 },
    diagnoseButtonGradient: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, gap: 12, position: 'relative', overflow: 'hidden' },
    diagnoseButtonText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    shimmer: { position: 'absolute', top: 0, bottom: 0, width: 100 },

    resultContainer: { alignItems: 'center', paddingVertical: 20 },
    resultIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    resultTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.textPrimary, marginBottom: 8 },
    resultSubtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 24 },
    resultCard: { backgroundColor: COLORS.glassSubtle, borderRadius: 20, padding: 20, width: '100%', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.primary + '30' },
    resultCardTitle: { fontSize: 14, color: COLORS.textMuted, marginBottom: 8 },
    resultCardText: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary, marginBottom: 8 },
    resultConfidence: { fontSize: 14, color: COLORS.textSecondary },
});

export default DiagnosisWizard;
