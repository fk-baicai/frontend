
(function (global) {
    'use strict';

    function lookupWikiScalarText(s) {
        var locMap = global.WIKI_SCALAR_LOC;
        if (locMap && locMap[s]) return locMap[s];
        if (locMap && locMap[s.toLowerCase()]) return locMap[s.toLowerCase()];
        if (WIKI_SCALAR_ZH[s]) return WIKI_SCALAR_ZH[s];
        if (WIKI_SCALAR_ZH[s.toLowerCase()]) return WIKI_SCALAR_ZH[s.toLowerCase()];
        return null;
    }

    function formatFixedDecimal2(v) {
        var f = global.ScDisplayFormat;
        if (f && f.formatFixedDecimal2) return f.formatFixedDecimal2(v);
        if (v == null || !Number.isFinite(Number(v))) return null;
        var text = Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return String(text).replace(/\.00(?!\d)/g, '');
    }


    function formatTinyDecimal(v) {
        var n = Number(v);
        if (!Number.isFinite(n)) return null;
        if (n === 0) return '0';
        var abs = Math.abs(n);
        var digits = 6;
        if (abs < 0.01) digits = 8;
        if (abs < 1e-4) digits = 12;
        if (abs < 1e-8) digits = 14;
        var s = n.toFixed(digits);
        return s.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
    }

    function formatWikiAuthenticNumber(v) {
        var n = Number(v);
        if (!Number.isFinite(n)) return null;
        if (n === 0) return formatFixedDecimal2(0);
        if (Math.abs(n) >= 0.005) return formatFixedDecimal2(n);
        return formatTinyDecimal(n);
    }


    function formatQuantumExactNumber(v) {
        var n = Number(v);
        if (!Number.isFinite(n)) return null;
        if (n === 0) return '0';
        var abs = Math.abs(n);
        if (abs !== 0 && abs < 0.005) return formatTinyDecimal(n);
        if (abs !== 0 && (abs < 1e-4 || abs >= 1e7)) return String(n);
        return n.toLocaleString('zh-CN', {
            useGrouping: true,
            maximumFractionDigits: 20,
            minimumFractionDigits: 0,
        });
    }

    function humanizeWikiFieldKey(key) {
        return String(key || '')
            .replace(/_formatted$/i, '')
            .replace(/_/g, ' ');
    }

    var DETAIL_SECTION_TITLE_EN = {
        占用电力段: 'power usage',
        护盾性能: 'shield performance',
        散热性能: 'cooling performance',
        电力段: 'power segment',
        跳跃调校: 'jump tuning',
        探测性能: 'detection performance',
        灵敏度: 'sensitivity',
        地面载具灵敏度: 'ground vehicle sensitivity',
        穿透: 'piercing',
        瞄准辅助: 'aim assist',
        跃迁与燃料: 'quantum travel and fuel',
        标准跃迁: 'standard jump',
        样条跃迁: 'spline jump',
        热能消耗: 'thermal energy draw',
        武器性能: 'weapon performance',
        伤害分项: 'damage breakdown',
        伤害: 'damage',
        散布: 'spread',
        热量: 'heat',
        炮台参数: 'turret',
        俯仰轴: 'pitch axis',
        偏航轴: 'yaw axis',
        导弹性能: 'missile',
        飞行: 'flight',
        目标锁定: 'target lock',
        爆炸参数: 'explosion',
        时序延迟: 'timing delays',
        挂架参数: 'rack',
        采矿性能: 'mining',
        激光功率: 'laser power',
        属性修正: 'modifiers',
        模组参数: 'module',
        器具参数: 'gadget',
        武器参数: 'weapon',
        伤害统计: 'damage stats',
        弹药: 'ammunition',
        开火模式: 'fire modes',
        投掷物参数: 'grenade',
        工具参数: 'utility',
        'EMP 性能': 'EMP',
        耐久与维修: 'durability and repair',
        近战参数: 'melee',
        攻击模式: 'attack modes',
        防护: 'protection',
        环境耐受: 'environmental tolerance',
        辐射防护: 'radiation protection',
        储物参数: 'storage',
        弹匣参数: 'magazine',
        弹药伤害: 'ammunition damage',
        瞄具参数: 'iron sight',
        枪口参数: 'barrel',
        下挂参数: 'underbarrel',
        配件修正: 'attachment modifiers',
        发射器导弹: 'launcher missile',
        打捞性能: 'salvage',
        燃料流速: 'fuel flow rate',
        技术参数: 'technical data',
        速度: 'speed',
        加力: 'boost',
        推力: 'thrust',
        加力倍率: 'boost multipliers',
        推进器: 'thrusters',
        悬浮: 'hover',
        '俯仰 / 偏航 / 滚转': 'pitch / yaw / roll',
        精度增强: 'enhanced stick precision',
        碰撞警告: 'collision warning',
        召回最近载具: 'recall vehicle',
    };

    function detailSectionDisplayTitle(title) {
        if (!isCatalogUiEnglish()) return title;
        if (title && DETAIL_SECTION_TITLE_EN[title]) return DETAIL_SECTION_TITLE_EN[title];
        return humanizeWikiFieldKey(title) || title;
    }

    var WIKI_NESTED_FIELD_LABELS_EN = {
        'damage.max': 'magazine damage max',
        'laser_power.min': 'min',
        'laser_power.max': 'max',
        'boost_capacitor.capacity': 'capacity',
        'accel_x.positive': 'strafe right',
        'accel_x.negative': 'strafe left',
        'accel_y.positive': 'forward',
        'accel_y.negative': 'reverse',
        'accel_z.positive': 'strafe up',
        'accel_z.negative': 'strafe down',
    };

    function appendWikiFieldUnitEn(key, display, nestedKey) {
        if (display == null || display === '') return display;
        if (display === 'Unlimited' || display === '无限') return isCatalogUiEnglish() ? 'Unlimited' : display;
        if (nestedKey === 'damage' && key === 'max') return display;
        if (nestedKey === 'laser_power' && (key === 'min' || key === 'max')) return display;
        if (nestedKey === 'boost_capacitor' && key === 'capacity') return display;
        if (!Object.prototype.hasOwnProperty.call(WIKI_FIELD_UNITS, key)) return display;
        var unit = WIKI_FIELD_UNITS[key];
        if (!unit) return display;
        var enUnit = unit
            .replace(/发/g, '')
            .replace(/枚/g, '')
            .replace(/个/g, '')
            .replace(/米/g, ' m')
            .replace(/秒/g, ' s')
            .replace(/分/g, ' min');
        return display + enUnit;
    }

    function formatWikiScalar(v) {
        if (v == null || v === '') return null;
        if (isCatalogUiEnglish()) {
            if (typeof v === 'boolean') return v ? 'Yes' : 'No';
            if (typeof v === 'number' && Number.isFinite(v)) {
                return formatWikiAuthenticNumber(v);
            }
            var us = String(v).trim();
            if (!us) return null;
            if (/^<= PLACEHOLDER =>$/i.test(us)) return null;
            return us;
        }
        if (typeof v === 'boolean') return v ? '是' : '否';
        if (typeof v === 'number' && Number.isFinite(v)) {
            return formatWikiAuthenticNumber(v);
        }
        var s = String(v).trim();
        if (!s) return null;
        if (/^<= PLACEHOLDER =>$/i.test(s)) return null;
        if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
            var d = new Date(s);
            if (!isNaN(d.getTime())) {
                return d.toLocaleString('zh-CN', { hour12: false });
            }
        }
        var multiBarrel = s.match(/^(.+?)\s*\(x(\d+)\)\s*$/i);
        if (multiBarrel) {
            var baseLabel = lookupWikiScalarText(multiBarrel[1].trim()) || multiBarrel[1].trim();
            var barrelCount = parseInt(multiBarrel[2], 10);
            if (barrelCount === 2) return baseLabel + '（双管）';
            if (barrelCount > 1) return baseLabel + '（×' + barrelCount + '）';
        }
        var hit = lookupWikiScalarText(s);
        if (hit) return hit;
        return s;
    }


    var WIKI_FIELD_UNITS = {
        rpm: ' RPM',
        range: ' m',
        effective_range: ' m',
        capacity: ' 发',
        damage_per_shot: '',
        lock_time: ' s',
        lock_range_max: ' m',
        lock_range_min: ' m',
        lock_angle: '°',
        speed: ' m/s',
        scm_speed: ' m/s',
        boost_speed_forward: ' m/s',
        boost_speed_backward: ' m/s',
        max_speed: ' m/s',
        regen_per_sec: '/s',
        pre_delay_time: ' s',
        ramp_up_time: ' s',
        ramp_down_time: ' s',
        collision_warn_time: ' s',
        collision_danger_close_warn_time: ' s',
        collision_warn_speed: ' m/s',
        max_speed_full_proximity_assist: ' m/s',
        max_speed_zero_proximity_assist: ' m/s',
        min_distance: ' m',
        max_distance: ' m',
        hover_height_at_destination: ' m',
        forward_offset: ' m',
        obstruction_detection_range: ' m',
        default_platform_detection_range: ' m',
        minimum_recall_distance: ' m',
        braking_distance_offset: ' m',
        legacy_max_speed: ' m/s',
        explosion_radius_min: ' m',
        explosion_radius_max: ' m',
        optimal_range: ' m',
        maximum_range: ' m',
        collection_point_radius: ' m',
        per_shot: '',
        cooling_delay: ' s',
        cooling_per_second: '/s',
        overheat_max_shots: ' 发',
        overheat_max_time: ' s',
        overheat_cooldown: ' s',
        sustained_60s: '',
        burst: '',
        alpha_total: '',
        damage_total: '',
        min: '°',
        max: '°',
        first_attack: '°',
        per_attack: '°',
        decay: '°',
        module_slots: ' 个',
        extraction_throughput: ' SCU/s',
        volume: ' SCU',
        missile_count: ' 枚',
        max_missiles: ' 枚',
        regen_rate: '/s',
        regen_time: ' s',
        regen_delay: ' s',
        cooldown: ' s',
        emp_radius: ' m',
        min_emp_radius: ' m',
        charge_duration: ' s',
        unleash_duration: ' s',
        cooldown_duration: ' s',
        cooldown_time: ' s',
        spool_up_time: ' s',
        duration: ' s',
        detection_lifetime: ' s',
        fuel_rate: ' SCU/s',
        max_lifetime: ' s',
        boost_speed: ' m/s',
        intercept_speed: ' m/s',
        terminal_speed: ' m/s',
        boost_phase_duration: ' s',
        terminal_phase_engagement_time: ' s',
        terminal_phase_engagement_angle: '°',
        range_max: ' m',
        range_min: ' m',
        angle: '°',
        arm_time: ' s',
        ignite_time: ' s',
        collision_delay_time: ' s',
        safety_distance: ' m',
        proximity: ' m',
        tracking_signal_min: ' dB',
        signal_amplifier: '',
        increase_rate: '/s',
        distance_min_assignment: ' m',
        distance_max_assignment: ' m',
        outside_range_buffer_distance: ' m',
        fuel_tank_size: '',
        radius_min: ' m',
        radius_max: ' m',
        time_to_full_speed: ' s',
        gforce_resistance: '',
    };
    var WIKI_BOOLEAN_NUM_KEYS = {
        enable_lifetime: true,
        allow_dumb_firing: true,
        requires_launcher: true,
        enable_cross_section_occlusion: true,
        is_cluster: true,
        can_be_used_for_take_down: true,
        can_block: true,
        can_dodge: true,
        can_be_used_in_prone: true,
    };

    function isUnlimitedRangeKey(key) {
        return key === 'lock_range_max' || key === 'lock_range_min' || key === 'range_max' || key === 'range_min';
    }

    var ATTACHMENT_SLOT_EXCLUDE_SUB_TYPES = { Magazine: 1 };
    var ATTACHMENT_SLOT_EXCLUDE_POSITIONS = { ITEM_GRAB: 1, MAGAZINE_WELL: 1 };

    function countWeaponAttachmentSlotsFromPorts(ports) {
        if (!Array.isArray(ports) || !ports.length) return null;
        var count = 0;
        for (var i = 0; i < ports.length; i++) {
            var p = ports[i];
            if (!p || typeof p !== 'object') continue;
            var sub = String(p.sub_type || '').trim();
            if (!sub || ATTACHMENT_SLOT_EXCLUDE_SUB_TYPES[sub]) continue;
            var pos = String(p.position || '').toUpperCase();
            if (ATTACHMENT_SLOT_EXCLUDE_POSITIONS[pos]) continue;
            var name = String(p.name || '').toLowerCase();
            if (name === 'item_grab' || name === 'magazine_attach') continue;
            count += 1;
        }
        return count;
    }

    function getWeaponAttachmentSlotCount(item) {
        var wf = item && item.wiki_fields;
        if (!wf) return null;
        if (typeof wf.attachment_slot_count === 'number' && Number.isFinite(wf.attachment_slot_count)) {
            return wf.attachment_slot_count;
        }
        var fromPorts = countWeaponAttachmentSlotsFromPorts(wf.ports);
        return fromPorts != null ? fromPorts : null;
    }

    function quantumDriveJump(item) {
        var q = item && item.wiki_fields && item.wiki_fields.quantum_drive;
        return q && q.standard_jump ? q.standard_jump : null;
    }

    function quantumSpeedMetersPerSec(jump) {
        if (!jump) return null;
        var formatted = String(jump.drive_speed_formatted || '');
        var matched = formatted.match(/([\d.]+)\s*(Gm|Mm|km|m)\/s/i);
        if (matched) {
            var n = Number(matched[1]);
            if (!Number.isFinite(n) || n <= 0) return null;
            var unit = matched[2].toLowerCase();
            if (unit === 'gm') return n * 1e9;
            if (unit === 'mm') return n * 1e6;
            if (unit === 'km') return n * 1e3;
            return n;
        }
        var raw = Number(jump.drive_speed);
        if (!Number.isFinite(raw) || raw <= 0) return null;
        if (raw < 1e5) return raw * 1e6;
        return raw;
    }

    function quantumTravel10GmSeconds(item) {
        var mps = quantumSpeedMetersPerSec(quantumDriveJump(item));
        if (!mps) return null;
        return (10 * 1e9) / mps;
    }

    function formatQuantumTravel10Gm(item) {
        var seconds = quantumTravel10GmSeconds(item);
        if (seconds == null) return null;
        if (seconds >= 3600) {
            var hours = Math.floor(seconds / 3600);
            var mins = Math.round((seconds % 3600) / 60);
            return hours + ' 小时 ' + mins + ' 分';
        }
        if (seconds >= 60) {
            var whole = Math.floor(seconds / 60);
            var rest = Math.round(seconds % 60);
            return rest ? whole + ' 分 ' + rest + ' 秒' : whole + ' 分';
        }
        var shown = seconds >= 10 ? Math.round(seconds) : Math.round(seconds * 10) / 10;
        return shown + ' 秒';
    }

    function formatWikiFieldDisplay(key, val, nestedKey, itemType) {
        if (val == null || val === '') return null;
        if (isCatalogUiEnglish()) {
            if (typeof val === 'number' && val < 0 && isUnlimitedRangeKey(key)) {
                return 'Unlimited';
            }
            if (WIKI_BOOLEAN_NUM_KEYS[key] && (val === 0 || val === 1)) {
                return val === 1 ? 'Yes' : 'No';
            }
            if (/_change$/i.test(String(key)) && typeof val === 'number' && Number.isFinite(val)) {
                if (val === 0) return null;
                return formatFixedDecimal2(Math.abs(val) * 100) + '%';
            }
            if (key === 'gforce_resistance' && typeof val === 'number' && Number.isFinite(val)) {
                return formatGforceSignedDisplay(val);
            }
            var displayUs = formatWikiScalar(val);
            if (displayUs == null) return null;
            return appendWikiFieldUnitEn(key, displayUs, nestedKey);
        }
        if (typeof val === 'number' && val < 0 && isUnlimitedRangeKey(key)) {
            return '无限';
        }
        if (WIKI_BOOLEAN_NUM_KEYS[key] && (val === 0 || val === 1)) {
            return val === 1 ? '是' : '否';
        }
        if (itemType === 'quantum' && typeof val === 'number' && Number.isFinite(val)) {
            var exact =
                key === 'fuel_rate' ? formatTinyDecimal(val) : formatQuantumExactNumber(val);
            if (exact == null) return null;
            return appendWikiFieldUnit(key, exact, nestedKey);
        }
        if (/_change$/i.test(String(key)) && typeof val === 'number' && Number.isFinite(val)) {
            if (val === 0) return null;
            return formatFixedDecimal2(Math.abs(val) * 100) + '%';
        }
        if (key === 'gforce_resistance' && typeof val === 'number' && Number.isFinite(val)) {
            return formatGforceSignedDisplay(val);
        }
        var display = formatWikiScalar(val);
        if (display == null) return null;
        return appendWikiFieldUnit(key, display, nestedKey);
    }

    function appendWikiFieldUnit(key, display, nestedKey) {
        if (display == null || display === '') return display;
        if (display === '无限') return display;
        if (nestedKey === 'damage' && key === 'max') return display;
        if (nestedKey === 'laser_power' && (key === 'min' || key === 'max')) return display;
        if (nestedKey === 'boost_capacitor' && key === 'capacity') return display;
        if (!Object.prototype.hasOwnProperty.call(WIKI_FIELD_UNITS, key)) return display;
        var unit = WIKI_FIELD_UNITS[key];
        if (!unit) return display;
        return display + unit;
    }

    var WIKI_NESTED_FIELD_LABELS = {
        'damage.max': '弹匣总伤害',
        'laser_power.min': '最小',
        'laser_power.max': '最大',
        'boost_capacitor.capacity': '容量',
        'boost_multiplier.positive': '前进',
        'boost_multiplier.negative': '后推',
        'accel_x.positive': '平移：向右',
        'accel_x.negative': '平移：向左',
        'accel_y.positive': '前进',
        'accel_y.negative': '后推',
        'accel_z.positive': '平移：向上',
        'accel_z.negative': '平移：向下',
    };


    var WIKI_DUPLICATE_FIELD_SKIP = {
        maximum: 'max',
        minimum: 'min',
        max_shield_health: 'max_health',
        max_shield_regen: 'regen_rate',
        effective_range: 'range',
        rof: 'rpm',
        capacity: 'magazine_size',
    };


    var WIKI_SCALAR_ZH = {
        'µSCU': 'µSCU',
        '[AUTO]': '全自动',
        '[SEMI]': '半自动',
        '[CHARGE]': '充能',
        'Plasma Canon': '电浆加农炮',
        Light: '轻甲',
        Medium: '中甲',
        Heavy: '重甲',
        'Ball Turret': '球形炮塔',
        'Top Turret': '顶部炮塔',
        'Bottom Turret': '底部炮塔',
        Modifier: '模组',
    };

    var ARMOR_CLASS_ZH = {
        Light: '轻甲',
        Medium: '中甲',
        Heavy: '重甲',
        light: '轻甲',
        medium: '中甲',
        heavy: '重甲',
    };

    var ARMOR_SLOT_ZH = {
        Helmet: '头盔',
        Torso: '躯干',
        Legs: '腿部',
        Arms: '手臂',
        Backpack: '背包',
        Undersuit: '底衣',
    };

    var ARMOR_TYPE_SLOT_FALLBACK = {
        armor_helmet: '头盔',
        armor_torso: '躯干',
        armor_legs: '腿部',
        armor_arms: '手臂',
        armor_backpack: '背包',
        armor_undersuit: '底衣',
    };

    var WIKI_FIELD_LABELS = {
        shield: '护盾',
        cooler: '散热器',
        power_plant: '发电机',
        quantum_drive: '量子驱动器',
        radar: '雷达',
        flight_controller: '飞行刀片',
        scm_speed: '速度',
        boost_speed_forward: '加力',
        boost_speed_backward: '后推',
        max_speed: '最大速度',
        pitch: '俯仰',
        yaw: '偏航',
        roll: '滚转',
        pitch_boosted: '俯仰 · 加力',
        yaw_boosted: '偏航 · 加力',
        roll_boosted: '滚转 · 加力',
        boost_capacitor: '加力',
        boost_activation: '加力',
        boost_multiplier: '推力',
        precision_mode: '精度增强',
        collision_detection: '碰撞警告',
        recall_params: '召回最近载具',
        gravlev: '悬浮',
        no_fuel_params: '燃料',
        thruster_decay: '推进器',
        torque_imbalance: 'torque imbalance',
        lift: 'lift',
        drag: 'drag',
        scm_max_drag: 'scm max drag',
        precision_landing: 'precision landing',
        threshold_ratio: 'threshold ratio',
        idle_cost: 'idle cost',
        linear_cost: 'linear cost',
        angular_cost: 'angular cost',
        regen_per_sec: 'regen per sec',
        pre_delay_time: 'pre delay',
        ramp_up_time: 'ramp up',
        ramp_down_time: 'ramp down',
        linear_accel: 'linear accel',
        angular_accel: 'angular accel',
        max_speed_full_proximity_assist: 'max speed full proximity assist',
        max_speed_zero_proximity_assist: 'max speed zero proximity assist',
        min_distance: 'min distance',
        max_distance: 'max distance',
        collision_warn_speed: 'collision warn speed',
        collision_warn_time: 'collision warn time',
        collision_danger_close_warn_time: 'danger close warn time',
        hover_height_at_destination: 'hover height at destination',
        forward_offset: 'forward offset',
        obstruction_detection_range: 'obstruction detection range',
        default_platform_detection_range: 'platform detection range',
        minimum_recall_distance: 'minimum recall distance',
        braking_distance_offset: 'braking distance offset',
        turn_friction: 'turn friction',
        air_controller_multiplier: 'air controller multiplier',
        anti_fall_multiplier: 'anti fall multiplier',
        lateral_strafe_multiplier: 'lateral strafe multiplier',
        linear_acceleration_modifier: 'linear acceleration modifier',
        angular_acceleration_modifier: 'angular acceleration modifier',
        angular_velocity_modifier: 'angular velocity modifier',
        legacy_max_speed: 'legacy max speed',
        jump_drive: '跳跃驱动器',
        max_health: '护盾容量',
        max_shield_health: '护盾容量',
        regen_rate: '回复速率',
        max_shield_regen: '最大回复',
        regen_time: '回复时间',
        decay_ratio: '衰减比',
        reserve_pool: '储备池',
        regen_delay: '回复延迟',
        electrical_charge_damage_resistance: '电荷伤害抗性',
        absorption: '吸收',
        resistance: '抗性',
        coolant_segment_generation: '冷却段生成',
        power_segment_generation: '电力段生成',
        power_output: '输出功率',
        cooldown: '冷却时间',
        sensitivity: '灵敏度',
        ground_vehicle_sensitivity: '地面载具灵敏度',
        piercing: '穿透',
        aim_assist: '瞄准辅助',
        drive_speed_formatted: '驱动速度',
        engage_speed_formatted: '启动速度',
        jump_range_formatted: '跃迁范围',
        disconnect_range_formatted: '断开距离',
        quantum_fuel_requirement: '量子燃料需求',
        fuel_rate: '燃料消耗',
        thermal_energy_draw: '热能消耗',
        standard_jump: '标准跃迁',
        alignment_rate: '对齐速率',
        alignment_decay_rate: '对齐衰减速率',
        tuning_rate: '调校速率',
        tuning_decay_rate: '调校衰减速率',
        fuel_usage_efficiency_multiplier: '燃料效率倍率',
        infrared: '红外',
        cross_section: '横截面',
        electromagnetic: '电磁',
        resource: '资源',
        db: '分贝',
        downed: '击倒延迟',
        damage: '受伤延迟',
        min: '最小',
        max: '最大',
        pre_ramp_up: '爬升前',
        ramp_up: '爬升',
        in_flight: '飞行中',
        ramp_down: '下降',
        post_ramp_down: '下降后',
        updated_at: 'Wiki 更新时间',
        cooldown_time: '冷却时间',
        stage_one_accel_rate: '一阶段加速度',
        stage_one_accel_rate_formatted: '一阶段加速度',
        stage_two_accel_rate: '二阶段加速度',
        stage_two_accel_rate_formatted: '二阶段加速度',
        engage_speed: '启动速度',
        engage_speed_formatted: '启动速度',
        drive_speed: '驱动速度',
        drive_speed_formatted: '驱动速度',
        interdiction_effect_time: '拦截生效时间',
        calibration_rate: '校准速率',
        min_calibration_requirement: '最低校准需求',
        max_calibration_requirement: '最高校准需求',
        calibration_process_angle_limit: '校准过程角度限制',
        calibration_warning_angle_limit: '校准警告角度',
        calibration_delay_in_seconds: '校准延迟',
        spool_up_time: '卷绕时间',
        fuel_consumption_scu_per_gm: '燃料消耗 SCU/Gm',
        fuel_efficiency: '燃料效率',
        travel_time_10gm: '10 Gm 航行时间',
        cooling_rate: '冷却速率',
        suppression_ir_factor: 'IR 抑制系数',
        suppression_heat_factor: '热量抑制系数',
        detection_lifetime: '探测持续时间',
        altitude_ceiling: '高度上限',
        enable_cross_section_occlusion: '横截面遮挡',
        disconnect_range: '断开距离',
        disconnect_range_formatted: '断开距离',
        jump_range: '跃迁范围',
        jump_range_formatted: '跃迁范围',
        type: '类型',
        class: '分类',
        regeneration: '弹药回复',
        sustained_60s: '60秒持续伤害',
        burst: '爆发伤害',
        alpha_total: '阿尔法总伤',
        alpha: '阿尔法伤害',
        dps: '秒伤',
        physical: '物理',
        energy: '能量',
        distortion: '畸变',
        thermal: '热能',
        biochemical: '生化',
        stun: '击晕',
        dps_total: '总 DPS',
        alpha_total: '单发总伤害',
        initial_capacity: '初始弹药',
        max_penetration_thickness: '最大穿透厚度',
        damage_falloff_level_1: '衰减等级 1',
        damage_falloff_level_2: '衰减等级 2',
        damage_falloff_level_3: '衰减等级 3',
        first_attack: '首发散布',
        per_attack: '逐发散布',
        min_change: '最小散布变化',
        max_change: '最大散布变化',
        first_attack_change: '首发散布变化',
        per_attack_change: '逐发散布变化',
        decay_change: '散布衰减变化',
        multiplier: '系数',
        multiplier_change: '系数变化',
        decay_multiplier: '衰减系数',
        ads_spread: '瞄准散布',
        decay: '散布衰减',
        minimum: '最小',
        maximum: '最大',
        damage_per_shot: '单发伤害',
        rpm: '射速',
        range: '射程',
        capacity: '弹匣容量',
        lock_time: '锁定时间',
        lock_range_max: '最大锁定距离',
        lock_range_min: '最小锁定距离',
        lock_angle: '锁定角度',
        speed: '速度',
        explosion_radius_min: '最小爆炸半径',
        explosion_radius_max: '最大爆炸半径',
        missile_count: '导弹数量',
        missile_size: '导弹尺寸',
        max_missiles: '最大导弹数',
        min_size: '最小尺寸',
        max_size: '最大尺寸',
        rotation_style: '旋转方式',
        mounts: '炮位数量',
        time_to_full_speed: '全速时间',
        acceleration_decay: '加速衰减',
        slaved_only: '仅从属模式',
        pitch_axis: '俯仰轴',
        yaw_axis: '偏航轴',
        signal_type: '信号类型',
        fuel_tank_size: '燃料箱容量',
        cluster_size: '集群数量',
        tracking_signal_min: '最小跟踪信号',
        enable_lifetime: '启用寿命限制',
        boost_speed: '加速速度',
        intercept_speed: '拦截速度',
        terminal_speed: '末端速度',
        boost_phase_duration: '加速阶段时长',
        terminal_phase_engagement_time: '末端交战时长',
        terminal_phase_engagement_angle: '末端交战角度',
        signal_resilience_min: '信号抗性下限',
        signal_resilience_max: '信号抗性上限',
        range_max: '最大距离',
        range_min: '最小距离',
        angle: '锁定锥角',
        signal_amplifier: '信号放大',
        increase_rate: '锁定提升速率',
        allow_dumb_firing: '允许盲射',
        arm_time: '引信时间',
        ignite_time: '点火延迟',
        collision_delay_time: '碰撞延迟',
        requires_launcher: '需要发射架',
        safety_distance: '安全距离',
        proximity: '近炸距离',
        is_cluster: '集群弹头',
        shatter_damage: '碎裂伤害',
        overcharge_rate: '过载充能率',
        inert_materials: '惰性物质',
        all_charge_rates: '全部充能速率',
        distance_min_assignment: '最小分配距离',
        distance_max_assignment: '最大分配距离',
        outside_range_buffer_distance: '范围外缓冲距离',
        sub_type: '子类型',
        damages: '伤害分项',
        damage_map: '伤害分布',
        flight: '飞行',
        target_lock: '目标锁定',
        explosion: '爆炸参数',
        delays: '时序延迟',
        radius_min: '最小爆炸半径',
        radius_max: '最大爆炸半径',
        detonation: '爆炸',
        piercing: '穿透',
        aim_assist: '瞄准辅助',
        modifier_map: '属性修正',
        spline_jump: '样条跃迁',
        ground_vehicle_sensitivity: '地面载具灵敏度',
        sensitivity: '灵敏度',
        mining_laser: '采矿激光',
        laser_power: '激光功率',
        module_slots: '模组槽位',
        throttle_lerp_speed: '节流响应',
        throttle_minimum: '最小节流',
        power_transfer: '功率传输',
        optimal_range: '最佳距离',
        maximum_range: '最大距离',
        extraction_throughput: '开采吞吐',
        collection_point_radius: '采集点半径',
        extraction_laser_power: '开采激光功率',
        mining_laser_power: '采矿激光功率',
        width: '宽度',
        height: '高度',
        length: '长度',
        volume: '储物体积',
        cargo_dimension: '货物空间',
        true_dimension: '实际尺寸',
        dimensions: '外形尺寸',
        ui_dimension: '界面尺寸',
        volume_converted: '体积',
        volume_converted_unit: '体积单位',
        health: '生命值',
        lifetime: '寿命',
        max_lifetime: '最大寿命',
        repairable: '可维修',
        salvageable: '可打捞',
        item_type: '物品类型',
        charges: '使用次数',
        duration: '持续时间',
        power_modifier: '功率修正',
        modifier_map: '属性修正',
        laser_instability: '不稳定性',
        cluster_factor: '集群系数',
        optimal_charge_window_size: '充能绿区',
        optimal_charge_rate: '最佳充能率',
        per_shot: '单发热量',
        cooling_delay: '冷却延迟',
        cooling_per_second: '每秒冷却',
        overheat_max_shots: '过热最大发数',
        overheat_max_time: '过热最大时长',
        overheat_cooldown: '过热冷却',
        damage_total: '总伤害',
        tracking_signal_min: '最小跟踪信号',
        collection_type: '采集类型',
        hit_type: '命中类型',
        fire_mode: '开火模式',
        ammo_type: '弹药类型',
        ammo_speed: '弹速',
        ammo_mass: '弹药质量',
        ammo_lifetime: '弹药寿命',
        personal_weapon: '个人武器',
        melee_weapon: '近战武器',
        can_be_used_for_take_down: '可用于制服',
        can_block: '可格挡',
        can_dodge: '可闪避',
        can_be_used_in_prone: '卧姿可用',
        stance_transition_melee_delay: '近战姿态切换延迟',
        attack_modes: '攻击模式',
        attack_impulse: '攻击冲量',
        force_knockdown: '强制击倒',
        stun_recovery_modifier: '眩晕恢复修正',
        block_stun_reduction_modifier: '格挡眩晕减免',
        block_stun_stamina_modifier: '格挡耐力修正',
        ignore_body_part_impulse_scale: '忽略部位冲量缩放',
        category: '攻击类型',
        suit_armor: '护甲',
        magazine: '弹匣',
        ammunition: '弹药',
        clothing: '服装',
        slot: '部位',
        armor_type: '护甲类型',
        garment_type: '服装类型',
        magazine_size: '弹匣容量',
        magazine_type: '弹匣类型',
        attachment_slot_count: '配件槽',
        effective_range: '有效射程',
        damages: '伤害分项',
        damage_resistance_map: '伤害减免',
        physical_change: '物理减伤',
        energy_change: '能量减伤',
        thermal_change: '热能减伤',
        biochemical_change: '生化减伤',
        distortion_change: '畸变减伤',
        stun_change: '击晕减伤',
        radiation_resistance: '辐射防护',
        maximum_radiation_capacity: '辐射容量',
        radiation_dissipation_rate: '辐射清除率',
        temp_resistance_min: '最低适用温度',
        temp_resistance_max: '最高适用温度',
        gforce_resistance: '抗 G 值',
        initial_ammo_count: '初始弹药',
        max_ammo_count: '最大弹药',
        max_restock_count: '最大补给次数',
        zoom_scale: '放大倍率',
        zoom_time_scale: '变焦时间系数',
        zoom_time_change: '变焦时间变化',
        second_zoom_scale: '第二放大倍率',
        hide_weapon_in_ads: '瞄准时隐藏武器',
        fstop_multiplier: '光圈系数',
        range_increment: '射程增量',
        auto_zeroing_time: '自动归零距离',
        default_range: '默认射程',
        max_range: '最大射程',
        spread: '散布',
        spread_change: '散布变化',
        aim_recoil: '后坐力',
        aim_recoil_change: '后坐力变化',
        visual_recoil: '视觉后坐力',
        visual_recoil_change: '视觉后坐力变化',
        projectile_speed: '弹速系数',
        projectile_speed_change: '弹速变化',
        muzzle_flash_multiplier: '枪口焰系数',
        muzzle_flash_change: '枪口焰变化',
        damage_multiplier: '伤害系数',
        damage_change: '伤害变化',
        fire_rate_multiplier: '射速系数',
        fire_rate_change: '射速变化',
        projectile_speed_multiplier: '弹速系数',
        projectile_speed_change: '弹速变化',
        sound_radius_multiplier: '声响系数',
        sound_radius_change: '声响变化',
        heat_generation_multiplier: '热量系数',
        heat_generation_change: '热量变化',
        ammo_cost_multiplier: '弹药消耗系数',
        ammo_cost_change: '弹药消耗变化',
        charge_time_multiplier: '充能时间系数',
        charge_time_change: '充能时间变化',
        salvage_speed_multiplier: '提取速度',
        radius_multiplier: '半径倍率',
        extraction_efficiency: '提取效率',
        is_networked: '网络化',
        is_relay: '中继',
        default_priority: '默认优先级',
        max_repair_count: '最大维修次数',
        time_to_repair: '维修耗时',
        health_ratio: '维修生命比例',
        distortion_damage: '畸变伤害',
        emp_radius: 'EMP 半径',
        min_emp_radius: '最小 EMP 半径',
        charge_duration: '充能时间',
        unleash_duration: '释放时间',
        cooldown_duration: '冷却时间',
        activate_on_attach: '挂载激活',
        ignore_wear: '忽略磨损',
        impact_damage: '冲击伤害',
        impact_damage_map: '冲击伤害分布',
        rof: '射速',
        class: '伤害类型',
        pellets_per_shot: '每发弹丸数',
        mode: '模式',
        damage_per_second: '每秒伤害',
        heat_per_shot: '单发热量',
        wear_per_shot: '单发磨损',
        shot_count: '连发数',
        cooldown_time: '冷却时间',
        ammo_per_shot: '每发耗弹',
    };

    var PERSONAL_WEAPON_DAMAGE_LABELS = {
        energy: '能量',
        impact: '冲击',
        thermal: '热能',
        physical: '物理',
        distortion: '畸变',
        biochemical: '生化',
        stun: '击晕',
    };

    var PERSONAL_WEAPON_MODE_LABELS = {
        auto: '全自动',
        fullauto: '全自动',
        full_auto: '全自动',
        'full auto': '全自动',
        semi: '半自动',
        semi_auto: '半自动',
        'semi auto': '半自动',
        burst: '点射',
        single: '单发',
        shotgun: '霰弹',
        charge: '充能',
        heal: '治疗',
        repair: '维修',
        salvage: '打捞',
        mining: '采矿',
        detach: '分离',
        tractorbeam: '牵引',
        tractor: '牵引',
    };

    function normalizePersonalWeaponModeToken(raw) {
        return String(raw || '')
            .trim()
            .replace(/^\[|\]$/g, '')
            .replace(/\s+/g, '_')
            .toLowerCase();
    }

    function formatPersonalWeaponModeLabel(mode) {
        var tokens = [mode && mode.localised, mode && mode.mode, mode && mode.type];
        for (var i = 0; i < tokens.length; i++) {
            var norm = normalizePersonalWeaponModeToken(tokens[i]);
            if (!norm) continue;
            if (PERSONAL_WEAPON_MODE_LABELS[norm]) return PERSONAL_WEAPON_MODE_LABELS[norm];
        }
        var fallback = String((mode && mode.mode) || (mode && mode.type) || '').trim();
        if (fallback) return fallback.replace(/_/g, ' ');
        return '未知模式';
    }

    function wikiFieldLabel(key, itemType, nestedKey) {
        if (isCatalogUiEnglish()) {
            if (nestedKey) {
                var nestedEn = WIKI_NESTED_FIELD_LABELS_EN[nestedKey + '.' + key];
                if (nestedEn) return nestedEn;
            }
            return humanizeWikiFieldKey(key);
        }
        if (nestedKey) {
            var nestedLabel = WIKI_NESTED_FIELD_LABELS[nestedKey + '.' + key];
            if (nestedLabel) return nestedLabel;
        }
        if (key === 'type') {
            if (itemType === 'ship_weapon') return '武器类型';
            if (itemType === 'ship_turret') return '炮台类型';
            if (itemType === 'mining_laser') return '激光类型';
            if (itemType === 'ship_module') return '模组类型';
            if (itemType === 'mining_gadget') return '器具类型';
            if (itemType === 'personal_weapon') return '武器类型';
            if (itemType === 'personal_armor') return '护甲类型';
            if (itemType === 'magazine') return '弹匣类型';
            if (itemType && itemType.indexOf('weapon_') === 0) return '武器类型';
            if (itemType && itemType.indexOf('armor_') === 0) return '护甲类型';
        }
        return WIKI_FIELD_LABELS[key] || String(key || '').replace(/_/g, ' ');
    }

    var SKIP_DETAIL_KEYS = {
        api_link: true,
        web_url: true,
        updated_at: true,
        modes: true,
        uuid: true,
        damage_map: true,
        impact_damage: true,
        impact_damage_map: true,
        classification: true,
        classification_label: true,
        class_name: true,
        manufacturer_description: true,
        position: true,
        sub_type: true,
        sub_type_label: true,
        dimension: true,
        melee_combat_config: true,
    };

    var MELEE_ATTACK_CATEGORY_LABEL = {
        BladeSlash: '挥砍',
        BladeStab: '刺击',
    };

    function meleeAttackCategoryDisplayLabel(cat) {
        var key = String(cat || '').trim();
        if (!isCatalogUiEnglish()) {
            return MELEE_ATTACK_CATEGORY_LABEL[key] || formatWikiScalar(key) || key || '攻击';
        }
        if (key === 'BladeSlash') return 'Blade slash';
        if (key === 'BladeStab') return 'Blade stab';
        return humanizeWikiFieldKey(key) || key || 'attack';
    }

    var TYPE_WIKI_BLOCK_KEY = {
        cooling: 'cooler',
        power: 'power_plant',
        shield: 'shield',
        quantum: 'quantum_drive',
        jump: 'jump_drive',
        radar: 'radar',
        flight: 'flight_controller',
        ship_weapon: 'vehicle_weapon',
        ship_turret: 'turret',
        ship_missile: 'missile',
        missile_rack: 'missile_rack',
        mining_laser: 'mining_laser',
        ship_module: 'mining_modifier',
        mining_gadget: 'mining_modifier',
        salvage_scraper: 'weapon_modifier',
        fuel_nozzle: 'resource_network',
        ship_emp: 'emp',
        weapon_pistol: 'personal_weapon',
        armor_helmet: 'suit_armor',
        armor_backpack: 'dimension',
        magazine: 'magazine',
        attachment_ironsight: 'iron_sight',
        attachment_barrel: 'weapon_modifier',
        attachment_bottom: 'laser_pointer',
        attachment_utility: 'weapon_modifier',
        attachment_missile: 'weapon_modifier',
        weapon_melee: 'melee_weapon',
        weapon_throwable: 'grenade',
        weapon_misc: 'personal_weapon',
    };

    function resolveWikiBlockKey(typeKey) {
        var key = String(typeKey || '');
        if (TYPE_WIKI_BLOCK_KEY[key]) return TYPE_WIKI_BLOCK_KEY[key];
        if (key.indexOf('weapon_') === 0) return 'personal_weapon';
        if (key === 'armor_backpack') return 'dimension';
        if (key === 'personal_armor') return 'suit_armor';
        if (key.indexOf('armor_') === 0) return 'suit_armor';
        return null;
    }

    function resolveDetailSectionKey(typeKey) {
        var key = String(typeKey || '');
        if (TYPE_DETAIL_SECTIONS[key]) return key;
        if (key === 'weapon_melee') return 'weapon_melee';
        if (key === 'weapon_throwable') return 'weapon_throwable';
        if (key === 'weapon_misc') return 'weapon_misc';
        if (key.indexOf('weapon_') === 0) return 'weapon_pistol';
        if (key === 'armor_backpack') return 'armor_backpack';
        if (key.indexOf('armor_') === 0) return 'armor_helmet';
        if (key.indexOf('attachment_') === 0) return key;
        if (key === 'personal_weapon') return 'weapon_pistol';
        if (key === 'personal_armor') return 'armor_helmet';
        return key;
    }

    function resolveEquipmentTypeKey(typeKey) {
        var key = String(typeKey || '');
        if (WIKI_TABLE_COLUMNS[key]) return key;
        if (TYPE_WIKI_BLOCK_KEY[key]) return key;
        if (key === 'weapon_melee') return 'weapon_melee';
        if (key === 'weapon_throwable') return 'weapon_throwable';
        if (key.indexOf('weapon_') === 0) return 'weapon_pistol';
        if (key.indexOf('armor_') === 0) return key === 'armor_backpack' ? 'armor_backpack' : 'armor_helmet';
        if (key === 'personal_weapon') return 'weapon_pistol';
        if (key === 'personal_armor') return 'armor_helmet';
        return key;
    }

    function getSalvageScraperBlock(item) {
        var wm = item && item.wiki_fields && item.wiki_fields.weapon_modifier;
        return wm && wm.salvage ? wm.salvage : null;
    }

    function getFuelNozzleRates(item) {
        var net = item && item.wiki_fields && item.wiki_fields.resource_network;
        var out = { hydrogen: null, quantum: null };
        if (!net || !Array.isArray(net.states)) return out;
        for (var si = 0; si < net.states.length; si++) {
            var deltas = (net.states[si] && net.states[si].deltas) || [];
            for (var di = 0; di < deltas.length; di++) {
                var d = deltas[di];
                if (!d || d.type !== 'Consumption' || d.rate == null) continue;
                if (d.resource === 'Fuel') out.hydrogen = d.rate;
                if (d.resource === 'QuantumFuel') out.quantum = d.rate;
            }
        }
        return out;
    }

    function formatMultiplierCell(val) {
        if (val == null || val === '') return null;
        var n = Number(val);
        if (!Number.isFinite(n)) return null;
        return '×' + formatWikiScalar(n);
    }

    function getSalvageItemTypeLabel(item) {
        var wf = item && item.wiki_fields;
        var data = wf && wf.description_data;
        if (Array.isArray(data)) {
            for (var i = 0; i < data.length; i++) {
                var row = data[i];
                if (!row) continue;
                var name = String(row.name || '').toLowerCase();
                if (name === 'item type' || name === 'type') {
                    return formatWikiScalar(row.value || row.type);
                }
            }
        }
        var className = String((wf && wf.class_name) || '').toLowerCase();
        var sub = String((wf && (wf.sub_type_label || wf.sub_type)) || '').toLowerCase();
        if (className.indexOf('tractor') >= 0 || sub.indexOf('tractor') >= 0) {
            return formatWikiScalar('Tractor Beam');
        }
        if (className.indexOf('scraper') >= 0 || sub.indexOf('scraper') >= 0) {
            return formatWikiScalar('Scraper Module');
        }
        if (sub && sub !== 'undefined') return formatWikiScalar(wf.sub_type_label || wf.sub_type);
        return formatWikiScalar('Scraper Module');
    }

    function rowsFromSalvageScraper(item) {
        var rows = [];
        var typeLabel = getSalvageItemTypeLabel(item);
        if (typeLabel) rows.push({ label: '模组类型', value: typeLabel });
        var s = getSalvageScraperBlock(item) || {};
        if (s.extraction_efficiency != null) {
            rows.push({
                label: '提取效率',
                value: formatFixedDecimal2(Number(s.extraction_efficiency) * 100) + '%',
            });
        }
        if (s.radius_multiplier != null) {
            rows.push({ label: '半径倍率', value: formatMultiplierCell(s.radius_multiplier) });
        }
        if (s.salvage_speed_multiplier != null) {
            rows.push({ label: '提取速度', value: formatMultiplierCell(s.salvage_speed_multiplier) });
        }
        return dedupeWikiDetailRows(rows);
    }

    function rowsFromFuelNozzle(item) {
        var rows = [];
        var rates = getFuelNozzleRates(item);
        if (rates.hydrogen != null) {
            rows.push({ label: '氢燃料流速', value: formatWikiScalar(rates.hydrogen) + ' SCU/s' });
        }
        if (rates.quantum != null) {
            rows.push({ label: '量子燃料流速', value: formatWikiScalar(rates.quantum) + ' SCU/s' });
        }
        return dedupeWikiDetailRows(rows);
    }

    function rowsFromComponentDurability(item) {
        var rows = [];
        var dur = item && item.wiki_fields && item.wiki_fields.durability;
        if (dur) {
            if (dur.health != null) rows.push({ label: '生命值', value: formatWikiScalar(dur.health) });
            if (dur.lifetime != null && Number(dur.lifetime) > 0) {
                rows.push({ label: '寿命', value: formatWikiScalar(dur.lifetime) });
            }
            if (dur.max_lifetime != null && Number(dur.max_lifetime) > 0) {
                rows.push({ label: '最大寿命', value: formatWikiScalar(dur.max_lifetime) });
            }
            if (dur.repairable != null) rows.push({ label: '可维修', value: formatWikiScalar(dur.repairable) });
            if (dur.salvageable != null) rows.push({ label: '可打捞', value: formatWikiScalar(dur.salvageable) });
        }
        var net = item && item.wiki_fields && item.wiki_fields.resource_network;
        var repair = net && net.repair;
        if (repair) {
            if (repair.max_repair_count != null) {
                rows.push({ label: '最大维修次数', value: formatWikiScalar(repair.max_repair_count) });
            }
            if (repair.time_to_repair != null) {
                rows.push({ label: '维修耗时', value: formatWikiScalar(repair.time_to_repair) + ' s' });
            }
            if (repair.health_ratio != null) {
                rows.push({
                    label: '维修生命比例',
                    value: formatFixedDecimal2(Number(repair.health_ratio) * 100) + '%',
                });
            }
        }
        return dedupeWikiDetailRows(rows);
    }

    function rowsFromFuelNozzleDurability(item) {
        return rowsFromComponentDurability(item);
    }

    function formatDimensionTriple(dim, unit) {
        if (!dim || dim.width == null || dim.height == null || dim.length == null) return null;
        return (
            formatWikiScalar(dim.width) +
            ' × ' +
            formatWikiScalar(dim.height) +
            ' × ' +
            formatWikiScalar(dim.length) +
            (unit || '')
        );
    }

    function rowsFromArmorBackpackStorage(item) {
        var rows = [];
        var dim = item && item.wiki_fields && item.wiki_fields.dimension;
        if (!dim) return rows;
        var cargo = dim.cargo_dimension;
        if (cargo && cargo.width != null && cargo.height != null && cargo.length != null) {
            var scu = Number(cargo.width) * Number(cargo.height) * Number(cargo.length);
            if (Number.isFinite(scu) && scu > 0) {
                var scuText = formatFixedDecimal2(scu);
                if (scuText == null || scuText === '') scuText = formatWikiScalar(scu);
                rows.push({ label: '储物容量', value: String(scuText) + ' SCU' });
            }
            rows.push({ label: '货物空间', value: formatDimensionTriple(cargo, ' m') });
        }
        var trueDim = dim.true_dimension || dim.dimensions;
        var trueText = formatDimensionTriple(trueDim, ' m');
        if (trueText) rows.push({ label: '实际尺寸', value: trueText });
        return dedupeWikiDetailRows(rows);
    }

    function rowsFromArmorBackpackResist(item) {
        var armor = item && item.wiki_fields && item.wiki_fields.suit_armor;
        var map = armor && armor.damage_resistance_map;
        if (!map) return [];
        return dedupeWikiDetailRows(
            rowsFromWikiObject(
                map,
                [
                    'physical_change',
                    'energy_change',
                    'thermal_change',
                    'biochemical_change',
                    'distortion_change',
                    'stun_change',
                ],
                'armor_helmet',
                'damage_resistance_map'
            )
        );
    }

    function rowsFromMissileRack(item) {
        var wf = (item && item.wiki_fields) || {};
        var rack = wf.missile_rack || {};
        var rows = [];
        var count = rack.missile_count != null ? rack.missile_count : wf.max_missiles;
        var size = rack.missile_size != null ? rack.missile_size : wf.max_size;
        var minSize = wf.min_size != null ? wf.min_size : rack.min_size;
        var maxSize = wf.max_size != null ? wf.max_size : rack.max_size;
        if (count != null) rows.push({ label: '导弹数量', value: formatWikiScalar(count) });
        if (size != null) rows.push({ label: '导弹尺寸', value: 'S' + formatWikiScalar(size) });
        if (minSize != null || maxSize != null) {
            if (minSize != null && maxSize != null && minSize !== maxSize) {
                rows.push({
                    label: '适配尺寸',
                    value: 'S' + formatWikiScalar(minSize) + ' – S' + formatWikiScalar(maxSize),
                });
            } else {
                rows.push({
                    label: '适配尺寸',
                    value: 'S' + formatWikiScalar(maxSize != null ? maxSize : minSize),
                });
            }
        }
        return dedupeWikiDetailRows(rows);
    }

    function getUtilityAttachmentKind(item) {
        var className = String((item && item.wiki_fields && item.wiki_fields.class_name) || '').toLowerCase();
        if (className.indexOf('healing') >= 0 || className.indexOf('medical') >= 0) return '医疗';
        if (className.indexOf('mining') >= 0) return '采矿';
        if (className.indexOf('salvage') >= 0 || className.indexOf('repair') >= 0) return '打捞/维修';
        if (className.indexOf('tractor') >= 0) return '牵引';
        var sub = item && item.wiki_fields && (item.wiki_fields.sub_type_label || item.wiki_fields.sub_type);
        return sub ? formatWikiScalar(sub) : null;
    }

    function rowsFromWeaponMisc(item) {
        var wf = (item && item.wiki_fields) || {};
        var rows = [];
        var sub = wf.sub_type_label || wf.sub_type;
        if (sub) rows.push({ label: '物品类型', value: formatWikiScalar(sub) });
        var grenadeRows = rowsFromGrenadeParams(item);
        if (grenadeRows && grenadeRows.length) return dedupeWikiDetailRows(rows.concat(grenadeRows));
        var pw = wf.personal_weapon || {};
        ['class', 'type', 'fire_mode', 'magazine_size', 'capacity', 'range', 'effective_range'].forEach(function (key) {
            if (pw[key] == null || pw[key] === '') return;
            rows.push({
                label: wikiFieldLabel(key, 'weapon_misc'),
                value: appendWikiFieldUnit(key, formatWikiScalar(pw[key]), 'weapon_misc'),
            });
        });
        return dedupeWikiDetailRows(rows);
    }

    function formatPowerSegmentCount(n) {
        if (!Number.isFinite(n)) return null;
        if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
        return String(Number(n.toFixed(2)));
    }

    function getResourcePowerSegments(item) {
        var net = item && item.wiki_fields && item.wiki_fields.resource_network;
        if (!net) return null;
        var u = net.usage && net.usage.power;
        var usageMax = u ? Number(u.max != null ? u.max : u.maximum) : NaN;
        if (Number.isFinite(usageMax) && usageMax > 0) return usageMax;
        var states = Array.isArray(net.states) ? net.states : [];
        var conversionRate = null;
        var highStart = null;
        for (var si = 0; si < states.length; si++) {
            var st = states[si];
            if (!st) continue;
            var deltas = st.deltas || [];
            for (var di = 0; di < deltas.length; di++) {
                var d = deltas[di];
                if (!d || d.resource !== 'Power') continue;
                if (String(d.type || '') === 'Generation') continue;
                var rate = Number(d.rate);
                if (Number.isFinite(rate) && rate > 0) conversionRate = rate;
            }
            var ranges = st.power_ranges || [];
            for (var ri = 0; ri < ranges.length; ri++) {
                var pr = ranges[ri];
                var start = pr && Number(pr.start);
                if (!Number.isFinite(start) || start <= 0) continue;
                if (Number(pr.modifier) === 1 || ri === ranges.length - 1) highStart = start;
            }
        }
        if (highStart != null) return highStart;
        if (conversionRate != null) return conversionRate;
        return null;
    }

    function formatResourcePowerUsageDisplay(item) {
        return formatPowerSegmentCount(getResourcePowerSegments(item));
    }

    function rowsFromPowerUsage(item) {
        var text = formatResourcePowerUsageDisplay(item);
        if (!text) return [];
        return [{ label: isCatalogUiEnglish() ? 'max power' : '满功率', value: text }];
    }

    function formatFlightMultiplierDelta(n, beneficialWhen) {
        var num = Number(n);
        if (!Number.isFinite(num)) return null;
        if (Math.abs(num - 1) < 0.0005) return null;
        if (num <= 0 || num > 2.5) return null;
        var pct = (num - 1) * 100;
        var text = (pct > 0 ? '+' : '') + formatFixedDecimal2(pct) + '%';
        var isGood = beneficialWhen === 'negative' ? pct < 0 : pct > 0;
        return { text: text, tone: isGood ? 'good' : 'bad' };
    }

    function flightAxisLabel(axis, sign) {
        var key = axis + '.' + sign;
        if (isCatalogUiEnglish()) {
            var en = {
                'accel_y.positive': 'forward',
                'accel_y.negative': 'reverse',
                'accel_x.positive': 'strafe right',
                'accel_x.negative': 'strafe left',
                'accel_z.positive': 'strafe up',
                'accel_z.negative': 'strafe down',
            };
            return en[key] || humanizeWikiFieldKey(key);
        }
        return (
            WIKI_NESTED_FIELD_LABELS[key] ||
            wikiFieldLabel(sign, 'flight', axis)
        );
    }

    function pushFlightDeltaRow(rows, label, value, beneficialWhen) {
        var delta = formatFlightMultiplierDelta(value, beneficialWhen);
        if (!delta) return;
        rows.push({ label: label, value: delta.text, tone: delta.tone });
    }

    function rowsFromFlightModifiers(item) {
        var fc = item && item.wiki_fields && item.wiki_fields.flight_controller;
        if (!fc) return [];
        var rows = [];
        var boostMul = fc.boost_multiplier || {};
        [
            ['accel_y', 'positive'],
            ['accel_y', 'negative'],
            ['accel_x', 'positive'],
            ['accel_x', 'negative'],
            ['accel_z', 'positive'],
            ['accel_z', 'negative'],
        ].forEach(function (pair) {
            var axis = boostMul[pair[0]];
            if (!axis) return;
            pushFlightDeltaRow(rows, flightAxisLabel(pair[0], pair[1]), axis[pair[1]], 'positive');
        });
        ['pitch', 'yaw', 'roll'].forEach(function (key) {
            pushFlightDeltaRow(rows, wikiFieldLabel(key, 'flight'), boostMul[key], 'positive');
        });
        return rows;
    }

    function rowsFromFlightBoost(item) {
        var fc = item && item.wiki_fields && item.wiki_fields.flight_controller;
        if (!fc) return [];
        var capRows = rowsFromWikiObject(fc.boost_capacitor, ['capacity'], 'flight', 'boost_capacitor');
        return capRows;
    }

    var flightBladeLocByCompact = null;
    var flightBladeLocPromise = null;

    function compactFlightLocKey(text) {
        return String(text || '')
            .replace(/,P$/i, '')
            .replace(/_/g, '')
            .toLowerCase();
    }

    function parseFlightBladeClass(className) {
        var cn = String(className || '').trim();
        if (!cn || !/^Controller_Flight_/i.test(cn)) return null;
        var rest = cn.replace(/^Controller_Flight_/i, '');
        var kind = 'standard';
        var ship = rest;
        var blade = rest.match(/^(.*?)(?:_Flight)?_Blade_(HND|SPD|STD)$/i);
        if (blade) {
            ship = blade[1];
            var code = String(blade[2] || '').toUpperCase();
            kind = code === 'HND' ? 'Handling' : code === 'SPD' ? 'Speed' : 'standard';
        } else if (/_GS$/i.test(rest)) {
            ship = rest.replace(/_GS$/i, '');
            kind = 'standard';
        }
        ship = ship.replace(/_Flight$/i, '');
        if (!ship) return null;
        return { ship: ship, kind: kind };
    }

    function flightBladeClassNameOf(item) {
        if (!item) return '';
        if (item.wiki_fields && item.wiki_fields.class_name) return String(item.wiki_fields.class_name).trim();
        if (item.class_name) return String(item.class_name).trim();
        return '';
    }

    function locApiBase() {
        var base =
            (typeof global !== 'undefined' &&
                (global.USS_SC_COMPONENTS_API_BASE || global.USS_AUTH_API_BASE || global.USS_REGISTER_API_BASE)) ||
            '';
        return String(base).replace(/\/$/, '');
    }

    function ensureFlightBladeLocIndex() {
        if (flightBladeLocByCompact) return Promise.resolve(flightBladeLocByCompact);
        if (flightBladeLocPromise) return flightBladeLocPromise;
        var url =
            locApiBase() +
            '/api/localization/categories/thing?q=' +
            encodeURIComponent('item_name_FLBL') +
            '&limit=200';
        flightBladeLocPromise = fetch(url)
            .then(function (res) {
                return res.json();
            })
            .then(function (data) {
                var map = Object.create(null);
                var entries = (data && data.entries) || [];
                for (var i = 0; i < entries.length; i++) {
                    var entry = entries[i];
                    if (!entry || !entry.key || !entry.value) continue;
                    if (!/^item_name_FLBL_/i.test(entry.key)) continue;
                    var body = String(entry.key).replace(/^item_name_/i, '');
                    map[compactFlightLocKey(body)] = String(entry.value).trim();
                }
                flightBladeLocByCompact = map;
                return map;
            })
            .catch(function () {
                flightBladeLocByCompact = Object.create(null);
                return flightBladeLocByCompact;
            });
        return flightBladeLocPromise;
    }

    function lookupFlightBladeZh(item) {
        if (!item || item.type !== 'flight' || !flightBladeLocByCompact) return '';
        var parsed = parseFlightBladeClass(flightBladeClassNameOf(item));
        if (!parsed) return '';
        var kinds = parsed.kind === 'standard' ? ['standard', 'Standard'] : [parsed.kind];
        for (var i = 0; i < kinds.length; i++) {
            var want = compactFlightLocKey('FLBL_' + parsed.ship + '_' + kinds[i]);
            if (flightBladeLocByCompact[want]) return flightBladeLocByCompact[want];
        }
        var generic = compactFlightLocKey('FLBL_generic_' + parsed.kind);
        return flightBladeLocByCompact[generic] || flightBladeLocByCompact[compactFlightLocKey('FLBL_generic_standard')] || '';
    }

    function applyFlightBladeLocName(item) {
        if (!item || item.type !== 'flight') return item;
        if (isCatalogUiEnglish()) return item;
        var zh = lookupFlightBladeZh(item);
        if (zh) {
            item.name_zh = zh;
            item.loc_matched = true;
        }
        return item;
    }

    var flightPeerByShip = Object.create(null);
    var flightPeerReady = false;
    var flightPeerPromise = null;

    function flightShipKeyOf(item) {
        var parsed = parseFlightBladeClass(flightBladeClassNameOf(item));
        return parsed ? compactFlightLocKey(parsed.ship) : '';
    }

    function ingestFlightBladePeers(items) {
        (items || []).forEach(function (item) {
            if (!item || item.type !== 'flight') return;
            var parsed = parseFlightBladeClass(flightBladeClassNameOf(item));
            if (!parsed) return;
            var key = compactFlightLocKey(parsed.ship);
            if (!flightPeerByShip[key]) flightPeerByShip[key] = {};
            flightPeerByShip[key][parsed.kind] = item;
        });
    }

    function ensureFlightBladePeerIndex() {
        if (flightPeerReady) return Promise.resolve(flightPeerByShip);
        if (flightPeerPromise) return flightPeerPromise;
        var url = locApiBase() + '/api/sc/components?type=flight&limit=200';
        flightPeerPromise = fetch(url)
            .then(function (res) {
                return res.json();
            })
            .then(function (data) {
                ingestFlightBladePeers((data && data.items) || []);
                flightPeerReady = true;
                return flightPeerByShip;
            })
            .catch(function () {
                flightPeerReady = true;
                return flightPeerByShip;
            });
        return flightPeerPromise;
    }

    function flightBaselineItem(item) {
        var parsed = parseFlightBladeClass(flightBladeClassNameOf(item));
        if (!parsed) return null;
        var group = flightPeerByShip[compactFlightLocKey(parsed.ship)];
        if (!group || !group.standard) return null;
        return group.standard;
    }

    function flightControllerOf(item) {
        return (item && item.wiki_fields && item.wiki_fields.flight_controller) || null;
    }

    function formatFlightStatWithDelta(item, field, unit, beneficialWhen) {
        var fc = flightControllerOf(item);
        if (!fc || fc[field] == null || fc[field] === '') return null;
        var val = Number(fc[field]);
        if (!Number.isFinite(val)) return null;
        var text = formatWikiScalar(val) + (unit || '');
        var parsed = parseFlightBladeClass(flightBladeClassNameOf(item));
        var baseItem = flightBaselineItem(item);
        if (!baseItem || (parsed && parsed.kind === 'standard')) {
            return { text: text, tone: '', value: val };
        }
        var baseFc = flightControllerOf(baseItem);
        var base = baseFc ? Number(baseFc[field]) : NaN;
        if (!Number.isFinite(base) || base === val) return { text: text, tone: '', value: val };
        var diff = val - base;
        var isGood = beneficialWhen === 'negative' ? diff < 0 : diff > 0;
        var delta = (diff > 0 ? '+' : '') + formatWikiScalar(diff);
        return {
            text: text,
            delta: delta,
            tone: isGood ? 'good' : 'bad',
            value: val,
            diff: diff,
        };
    }

    function rowsFromFlightCompared(item, fields, unit) {
        var rows = [];
        (fields || []).forEach(function (field) {
            var hit = formatFlightStatWithDelta(item, field, unit || '', 'positive');
            if (!hit) return;
            rows.push({
                label: wikiFieldLabel(field, 'flight'),
                value: hit.text,
                delta: hit.delta || undefined,
                tone: hit.tone || undefined,
            });
        });
        return rows;
    }

    function flightListStat(item, field, unit) {
        return formatFlightStatWithDelta(item, field, unit || '', 'positive');
    }

    function pruneUnlocalizedFlightRows(item, sections) {
        if (!item || item.type !== 'flight' || isCatalogUiEnglish()) return sections;
        return (sections || [])
            .map(function (sec) {
                var rows = (sec.rows || []).filter(function (row) {
                    return row && row.label && /[\u4e00-\u9fff]/.test(String(row.label));
                });
                return Object.assign({}, sec, { rows: rows });
            })
            .filter(function (sec) {
                return sec.rows && sec.rows.length;
            });
    }

    var POWER_USAGE_COLUMN = {
        key: 'wiki_pwr_use',
        label: '占用电力段',
        get: function (item) {
            return formatResourcePowerUsageDisplay(item);
        },
        sortGet: function (item) {
            return getResourcePowerSegments(item);
        },
    };

    function getItemDurabilityHealth(item) {
        var d = item && item.wiki_fields && item.wiki_fields.durability;
        if (d && d.health != null) return d.health;
        return null;
    }

    function formatComponentDurabilityDisplay(item) {
        var h = getItemDurabilityHealth(item);
        return h != null ? formatWikiScalar(h) : null;
    }

    var COMPONENT_DURABILITY_COLUMN = {
        key: 'wiki_comp_dur',
        label: '组件耐久',
        get: function (item) {
            return formatComponentDurabilityDisplay(item);
        },
        sortGet: function (item) {
            var h = getItemDurabilityHealth(item);
            return h != null ? Number(h) : null;
        },
    };

    function getComponentDurabilityColumn() {
        return COMPONENT_DURABILITY_COLUMN;
    }

    var TYPE_DETAIL_SECTIONS = {
        shield: [
            { title: '占用电力段', custom: 'power_usage' },
            {
                title: '护盾性能',
                fields: [
                    'max_health',
                    'regen_rate',
                    'regen_time',
                    'regen_delay',
                    'decay_ratio',
                    'reserve_pool',
                    'electrical_charge_damage_resistance',
                    'absorption',
                    'resistance',
                ],
            },
        ],
        cooling: [
            { title: '占用电力段', custom: 'power_usage' },
            {
                title: '散热性能',
                fields: ['coolant_segment_generation', 'cooling_rate', 'suppression_ir_factor', 'suppression_heat_factor'],
            },
        ],
        power: [
            {
                title: '电力段',
                fields: ['power_segment_generation'],
            },
        ],
        jump: [
            { title: '占用电力段', custom: 'power_usage' },
            {
                title: '跳跃调校',
                fields: [
                    'alignment_rate',
                    'alignment_decay_rate',
                    'tuning_rate',
                    'tuning_decay_rate',
                    'fuel_usage_efficiency_multiplier',
                ],
            },
        ],
        flight: [
            { title: '占用电力段', custom: 'power_usage' },
            { title: '速度', custom: 'flight_speed' },
            { title: '俯仰 / 偏航 / 滚转', custom: 'flight_turn' },
            { title: '加力倍率', custom: 'flight_modifiers' },
            { title: '加力', custom: 'flight_boost' },
        ],
        radar: [
            { title: '占用电力段', custom: 'power_usage' },
            {
                title: '探测性能',
                fields: [
                    'detection_lifetime',
                    'altitude_ceiling',
                    'enable_cross_section_occlusion',
                    'cooldown',
                    'piercing',
                    'aim_assist',
                ],
            },
            { title: '灵敏度', nested: 'sensitivity', fields: ['infrared', 'electromagnetic', 'cross_section', 'resource', 'db'] },
            { title: '地面载具灵敏度', nested: 'ground_vehicle_sensitivity', fields: ['infrared', 'electromagnetic', 'cross_section', 'resource', 'db'] },
            { title: '穿透', nested: 'piercing', fields: ['infrared', 'electromagnetic', 'cross_section', 'resource', 'db'] },
            {
                title: '瞄准辅助',
                nested: 'aim_assist',
                fields: ['distance_min_assignment', 'distance_max_assignment', 'outside_range_buffer_distance'],
            },
        ],
        quantum: [
            { title: '占用电力段', custom: 'power_usage' },
            {
                title: '跃迁与燃料',
                fields: [
                    'jump_range_formatted',
                    'disconnect_range_formatted',
                    'quantum_fuel_requirement',
                    'fuel_rate',
                    'fuel_consumption_scu_per_gm',
                    'fuel_efficiency',
                    'travel_time_10gm',
                ],
            },
            { title: '标准跃迁', nested: 'standard_jump', fields: [
                'drive_speed_formatted',
                'engage_speed_formatted',
                'cooldown_time',
                'stage_one_accel_rate_formatted',
                'stage_two_accel_rate_formatted',
                'interdiction_effect_time',
                'calibration_rate',
                'min_calibration_requirement',
                'max_calibration_requirement',
                'calibration_process_angle_limit',
                'calibration_warning_angle_limit',
                'calibration_delay_in_seconds',
                'spool_up_time',
            ] },
            { title: '样条跃迁', nested: 'spline_jump', fields: [
                'drive_speed_formatted',
                'engage_speed_formatted',
                'cooldown_time',
                'stage_one_accel_rate_formatted',
                'stage_two_accel_rate_formatted',
                'interdiction_effect_time',
                'calibration_rate',
                'min_calibration_requirement',
                'max_calibration_requirement',
                'calibration_process_angle_limit',
                'calibration_warning_angle_limit',
                'calibration_delay_in_seconds',
                'spool_up_time',
            ] },
            {
                title: '热能消耗',
                nested: 'thermal_energy_draw',
                fields: ['pre_ramp_up', 'ramp_up', 'in_flight', 'ramp_down', 'post_ramp_down'],
            },
        ],
        ship_weapon: [
            {
                title: '武器性能',
                fields: ['type', 'damage_per_shot', 'rpm', 'range', 'capacity'],
            },
            {
                title: '伤害分项',
                nested: 'damages',
                fields: [],
            },
            {
                title: '伤害分项',
                nested: 'damage_map',
                fields: ['physical', 'energy', 'distortion', 'thermal', 'biochemical', 'stun'],
            },
            {
                title: '伤害',
                nested: 'damage',
                fields: ['burst', 'sustained_60s', 'max'],
            },
            {
                title: '散布',
                nested: 'spread',
                fields: ['min', 'first_attack', 'per_attack', 'decay', 'max'],
            },
            {
                title: '热量',
                nested: 'heat',
                fields: [
                    'per_shot',
                    'cooling_delay',
                    'cooling_per_second',
                    'overheat_max_shots',
                    'overheat_max_time',
                    'overheat_cooldown',
                ],
            },
        ],
        ship_turret: [
            {
                title: '炮台参数',
                fields: ['rotation_style', 'mounts', 'min_size', 'max_size'],
            },
            {
                title: '俯仰轴',
                nested: 'pitch_axis',
                fields: ['speed', 'time_to_full_speed', 'acceleration_decay', 'slaved_only'],
            },
            {
                title: '偏航轴',
                nested: 'yaw_axis',
                fields: ['speed', 'time_to_full_speed', 'acceleration_decay', 'slaved_only'],
            },
        ],
        ship_missile: [
            {
                title: '导弹性能',
                fields: [
                    'signal_type',
                    'damage_total',
                    'speed',
                    'lock_time',
                    'lock_range_max',
                    'lock_range_min',
                    'lock_angle',
                    'explosion_radius_min',
                    'explosion_radius_max',
                    'tracking_signal_min',
                    'fuel_tank_size',
                ],
            },
            {
                title: '飞行',
                nested: 'flight',
                fields: [
                    'enable_lifetime',
                    'max_lifetime',
                    'range',
                    'boost_speed',
                    'intercept_speed',
                    'terminal_speed',
                    'boost_phase_duration',
                    'terminal_phase_engagement_time',
                    'terminal_phase_engagement_angle',
                ],
            },
            {
                title: '目标锁定',
                nested: 'target_lock',
                fields: [
                    'signal_resilience_min',
                    'signal_resilience_max',
                    'range_max',
                    'range_min',
                    'angle',
                    'signal_amplifier',
                    'increase_rate',
                    'allow_dumb_firing',
                ],
            },
            {
                title: '爆炸参数',
                nested: 'explosion',
                fields: ['is_cluster', 'requires_launcher', 'safety_distance', 'proximity'],
            },
            {
                title: '时序延迟',
                nested: 'delays',
                fields: ['arm_time', 'ignite_time', 'collision_delay_time'],
            },
            {
                title: '伤害分项',
                nested: 'damage_map',
                fields: ['physical', 'energy', 'distortion', 'thermal', 'biochemical', 'stun'],
            },
        ],
        missile_rack: [
            {
                title: '挂架参数',
                custom: 'missile_rack',
            },
        ],
        mining_laser: [
            {
                title: '采矿性能',
                fields: [
                    'type',
                    'optimal_range',
                    'maximum_range',
                    'extraction_throughput',
                    'module_slots',
                    'power_transfer',
                    'throttle_minimum',
                    'throttle_lerp_speed',
                    'collection_point_radius',
                    'extraction_laser_power',
                    'mining_laser_power',
                ],
            },
            { title: '激光功率', nested: 'laser_power', fields: ['min', 'max'] },
            {
                title: '属性修正',
                nested: 'modifier_map',
                fields: [
                    'laser_instability',
                    'optimal_charge_window_size',
                    'resistance',
                    'optimal_charge_rate',
                    'inert_materials',
                    'all_charge_rates',
                    'overcharge_rate',
                    'shatter_damage',
                ],
            },
        ],
        ship_module: [
            {
                title: '模组参数',
                fields: ['type', 'item_type', 'charges', 'duration'],
            },
            { title: '属性修正', nested: 'modifier_map', fields: ['laser_instability', 'optimal_charge_window_size', 'resistance', 'optimal_charge_rate', 'inert_materials', 'all_charge_rates', 'overcharge_rate', 'shatter_damage'] },
        ],
        mining_gadget: [
            {
                title: '器具参数',
                fields: ['type', 'item_type', 'charges', 'duration'],
            },
            {
                title: '属性修正',
                nested: 'modifier_map',
                fields: [
                    'laser_instability',
                    'optimal_charge_window_size',
                    'resistance',
                    'optimal_charge_rate',
                    'cluster_factor',
                    'inert_materials',
                    'all_charge_rates',
                    'overcharge_rate',
                    'shatter_damage',
                ],
            },
        ],
        weapon_pistol: [
            {
                title: '武器参数',
                fields: ['type', 'class', 'magazine_type', 'magazine_size', 'pellets_per_shot', 'range', 'effective_range', 'capacity'],
            },
            {
                title: '伤害分项',
                nested: 'damages',
                fields: [],
            },
            {
                title: '伤害统计',
                nested: 'damage',
                fields: ['alpha_total', 'dps_total'],
            },
            {
                title: '散布',
                nested: 'spread',
                fields: ['min', 'first_attack', 'per_attack', 'decay', 'max'],
            },
            {
                title: '弹药',
                nested: 'ammunition',
                fields: ['speed', 'range', 'lifetime', 'capacity', 'initial_capacity', 'max_penetration_thickness'],
            },
            {
                title: '开火模式',
                nested: 'modes',
                fields: [],
            },
        ],
        weapon_throwable: [
            {
                title: '投掷物参数',
                custom: 'grenade_params',
            },
        ],
        weapon_misc: [
            {
                title: '工具参数',
                custom: 'weapon_misc',
            },
        ],
        ship_emp: [
            {
                title: 'EMP 性能',
                fields: [
                    'distortion_damage',
                    'emp_radius',
                    'min_emp_radius',
                    'charge_duration',
                    'unleash_duration',
                    'cooldown_duration',
                ],
            },
            {
                title: '耐久与维修',
                custom: 'component_durability',
            },
        ],
        weapon_melee: [
            {
                title: '近战参数',
                fields: [
                    'can_be_used_for_take_down',
                    'can_block',
                    'can_dodge',
                    'can_be_used_in_prone',
                    'stance_transition_melee_delay',
                ],
            },
            {
                title: '攻击模式',
                custom: 'melee_attacks',
            },
        ],
        armor_helmet: [
            {
                title: '防护',
                nested: 'damage_resistance_map',
                fields: ['physical_change', 'energy_change', 'thermal_change', 'biochemical_change', 'distortion_change', 'stun_change'],
            },
            {
                title: '环境耐受',
                fields: ['temp_resistance_min', 'temp_resistance_max', 'gforce_resistance'],
            },
            {
                title: '辐射防护',
                nested: 'radiation_resistance',
                fields: ['maximum_radiation_capacity', 'radiation_dissipation_rate'],
            },
        ],
        armor_backpack: [
            {
                title: '储物参数',
                custom: 'armor_backpack',
            },
            {
                title: '防护',
                custom: 'armor_backpack_resist',
            },
        ],
        magazine: [
            {
                title: '弹匣参数',
                fields: ['initial_ammo_count', 'max_restock_count', 'max_ammo_count'],
            },
            {
                title: '弹药',
                nested: 'ammunition',
                fields: ['capacity', 'range', 'lifetime', 'speed'],
            },
            {
                title: '弹药伤害',
                custom: 'magazine_damage',
            },
        ],
        attachment_ironsight: [
            {
                title: '瞄具参数',
                custom: 'ironsight',
            },
        ],
        attachment_barrel: [
            {
                title: '枪口参数',
                custom: 'barrel',
            },
        ],
        attachment_bottom: [
            {
                title: '下挂参数',
                custom: 'bottom',
            },
        ],
        attachment_utility: [
            {
                title: '配件修正',
                custom: 'utility',
            },
        ],
        attachment_missile: [
            {
                title: '发射器导弹',
                custom: 'missile_attachment',
            },
        ],
        salvage_scraper: [
            {
                title: '打捞性能',
                custom: 'salvage_scraper',
            },
        ],
        fuel_nozzle: [
            {
                title: '燃料流速',
                custom: 'fuel_nozzle',
            },
            {
                title: '耐久与维修',
                custom: 'fuel_nozzle_durability',
            },
        ],
    };

    function dedupeWikiDetailRows(rows) {
        var seenLabels = Object.create(null);
        return (rows || []).filter(function (row) {
            if (!row || !row.label) return false;
            if (seenLabels[row.label]) return false;
            seenLabels[row.label] = true;
            return true;
        });
    }

    function shouldSkipRawWikiKey(key, obj) {
        if (SKIP_DETAIL_KEYS[key]) return true;
        if (key.endsWith('_formatted')) return false;
        var formatted = obj[key + '_formatted'];
        if (formatted != null && formatted !== '') return true;
        if (key === 'jump_range' && obj.jump_range_formatted) return true;
        if (key === 'disconnect_range' && obj.disconnect_range_formatted) return true;
        if (key === 'drive_speed' && obj.drive_speed_formatted) return true;
        if (key === 'engage_speed' && obj.engage_speed_formatted) return true;
        if (key === 'stage_one_accel_rate' && obj.stage_one_accel_rate_formatted) return true;
        if (key === 'stage_two_accel_rate' && obj.stage_two_accel_rate_formatted) return true;
        return false;
    }

    function formatWikiDimensionBox(val) {
        if (!val || typeof val !== 'object' || Array.isArray(val)) return null;
        var w = val.width;
        var h = val.height;
        var l = val.length;
        if (w == null && h == null && l == null) return null;
        return (
            (w != null ? formatWikiScalar(w) : '—') +
            ' × ' +
            (h != null ? formatWikiScalar(h) : '—') +
            ' × ' +
            (l != null ? formatWikiScalar(l) : '—') +
            ' m'
        );
    }

    function buildRowForWikiField(block, key, itemType, nestedKey) {
        if (!block) return null;
        if (key === 'travel_time_10gm' && block.standard_jump) {
            var travel = formatQuantumTravel10Gm({ wiki_fields: { quantum_drive: block } });
            if (travel) return { label: wikiFieldLabel(key, itemType, nestedKey), value: travel };
        }
        var val = block[key];
        if (val == null || val === '') return null;
        if (
            (val === 0 || val === '0') &&
            (key === 'magazine_size' ||
                key === 'capacity' ||
                key === 'initial_capacity' ||
                nestedKey === 'damage_map' ||
                nestedKey === 'impact_damage_map')
        ) {
            return null;
        }
        if (Array.isArray(val)) return null;
        if (typeof val === 'object') {
            if (
                key === 'cargo_dimension' ||
                key === 'true_dimension' ||
                key === 'dimensions' ||
                key === 'ui_dimension'
            ) {
                var box = formatWikiDimensionBox(val);
                if (box) return { label: wikiFieldLabel(key, itemType, nestedKey), value: box };
            }
            if (val.formatted != null && val.formatted !== '') {
                return { label: wikiFieldLabel(key, itemType, nestedKey), value: formatWikiScalar(val.formatted) };
            }
            if (val.seconds != null && val.formatted) {
                return { label: wikiFieldLabel(key, itemType, nestedKey), value: formatWikiScalar(val.formatted) };
            }
            return null;
        }
        var display = formatWikiFieldDisplay(key, val, nestedKey, itemType);
        if (display == null) return null;
        return { label: wikiFieldLabel(key, itemType, nestedKey), value: display };
    }

    function shouldSkipDuplicateWikiKey(key, obj) {
        var primary = WIKI_DUPLICATE_FIELD_SKIP[key];
        if (!primary) return false;
        if (obj[primary] == null || obj[primary] === '') return false;
        return true;
    }

    function isMeaningfulDamageAmount(n) {
        if (!Number.isFinite(n) || n === 0) return false;
        return Math.abs(n) >= 0.05;
    }

    function mergeDamagePartsByType(parts) {
        var order = [];
        var sums = Object.create(null);
        (parts || []).forEach(function (entry) {
            if (!entry) return;
            var key = String(entry.name || entry.type || 'damage')
                .trim()
                .toLowerCase();
            if (!sums[key]) {
                sums[key] = { name: key, damage: 0 };
                order.push(key);
            }
            sums[key].damage += Number(entry.damage);
        });
        return order.map(function (key) {
            return sums[key];
        });
    }

    function personalWeaponDamagesParts(w) {
        var damages = w && w.damages;
        if (!Array.isArray(damages) || !damages.length) return [];
        var raw = damages.filter(function (entry) {
            return entry && entry.damage != null && entry.damage !== '' && isMeaningfulDamageAmount(Number(entry.damage));
        });
        return mergeDamagePartsByType(raw);
    }

    function typedDamagePartsFromMap(map) {
        if (!map || typeof map !== 'object' || Array.isArray(map)) return [];
        var order = ['physical', 'energy', 'distortion', 'thermal', 'biochemical', 'stun', 'impact'];
        var parts = [];
        var seen = Object.create(null);
        function pushKey(key) {
            if (seen[key]) return;
            var n = Number(map[key]);
            if (!isMeaningfulDamageAmount(n)) return;
            seen[key] = true;
            parts.push({ name: String(key).toLowerCase(), damage: n });
        }
        order.forEach(pushKey);
        Object.keys(map).forEach(pushKey);
        return parts;
    }


    function collectTypedDamageParts(w) {
        var fromArr = personalWeaponDamagesParts(w);
        if (fromArr.length) return fromArr;
        var fromMap = typedDamagePartsFromMap(w && w.damage_map);
        if (fromMap.length) return fromMap;
        return typedDamagePartsFromMap(w && w.ammunition && w.ammunition.impact_damage_map);
    }

    function sumTypedDamageParts(parts) {
        return (parts || []).reduce(function (sum, entry) {
            return sum + Number(entry.damage);
        }, 0);
    }


    function personalWeaponShotDamageNumber(w) {
        if (!w) return null;
        var parts = collectTypedDamageParts(w);
        var partSum = parts.length ? sumTypedDamageParts(parts) : 0;
        var d = w.damage_per_shot != null ? w.damage_per_shot : w.damage_total;
        var dn = d != null && d !== '' ? Number(d) : NaN;
        if (parts.length >= 2 && partSum) return partSum;
        if (Number.isFinite(dn) && dn !== 0) return dn;
        if (partSum) return partSum;
        if (Number.isFinite(dn)) return dn;
        return null;
    }

    function personalWeaponDamageTypeLabel(entry) {
        var raw = String((entry && (entry.name || entry.type)) || '')
            .trim()
            .toLowerCase();
        if (isCatalogUiEnglish()) return raw || 'damage';
        return PERSONAL_WEAPON_DAMAGE_LABELS[raw] || wikiFieldLabel(raw) || '伤害';
    }


    function listPersonalWeaponShotDamageChips(w) {
        var n = personalWeaponShotDamageNumber(w);
        if (n == null || !Number.isFinite(n)) return [];
        return [{ label: isCatalogUiEnglish() ? 'damage per shot' : '单发伤害', value: formatWikiScalar(n) }];
    }

    function chipsFromWikiDamageMap(map) {
        if (!map || typeof map !== 'object') return [];
        var order = ['physical', 'energy', 'distortion', 'thermal', 'biochemical', 'stun', 'impact'];
        var chips = [];
        var seen = Object.create(null);
        function pushKey(key) {
            if (seen[key]) return;
            var n = Number(map[key]);
            if (!isMeaningfulDamageAmount(n)) return;
            seen[key] = true;
            var typeLabel =
                PERSONAL_WEAPON_DAMAGE_LABELS[String(key).toLowerCase()] || wikiFieldLabel(key) || '伤害';
            var chipLabel = isCatalogUiEnglish() ? typeLabel : typeLabel + '伤害';
            chips.push({ label: chipLabel, value: formatWikiScalar(n) });
        }
        order.forEach(pushKey);
        Object.keys(map).forEach(pushKey);
        return chips;
    }


    function detailPersonalWeaponShotDamageChips(w) {
        if (!w) return [];
        var parts = collectTypedDamageParts(w);
        if (parts.length) {
            return parts.map(function (entry) {
                return {
                    label: personalWeaponDamageTypeLabel(entry),
                    value: formatWikiScalar(entry.damage),
                };
            });
        }
        var n = personalWeaponShotDamageNumber(w);
        if (n == null || !Number.isFinite(n) || n === 0) return [];
        return [{ label: isCatalogUiEnglish() ? 'damage per shot' : '单发伤害', value: formatWikiScalar(n) }];
    }

    function formatPersonalWeaponShotDamage(w) {
        var n = personalWeaponShotDamageNumber(w);
        return n != null && Number.isFinite(n) ? formatWikiScalar(n) : null;
    }

    function personalWeaponRpmNumber(w) {
        if (!w) return null;
        var rpm = w.rpm != null ? w.rpm : w.rof;
        if (rpm != null && rpm !== '' && Number(rpm) !== 0) return Number(rpm);
        var modes = w.modes;
        if (Array.isArray(modes)) {
            for (var i = 0; i < modes.length; i++) {
                var m = modes[i];
                var r = m && (m.rpm != null ? m.rpm : m.rof);
                if (r != null && r !== '' && Number(r) !== 0) return Number(r);
            }
        }
        if (rpm != null && rpm !== '') return Number(rpm);
        return null;
    }

    function formatPersonalWeaponRpm(w) {
        var n = personalWeaponRpmNumber(w);
        return n != null && Number.isFinite(n) ? formatWikiScalar(n) : null;
    }

    function sumDamageTypeMap(map) {
        if (!map || typeof map !== 'object') return 0;
        var sum = 0;
        Object.keys(map).forEach(function (key) {
            var n = Number(map[key]);
            if (Number.isFinite(n)) sum += n;
        });
        return sum;
    }

    function vehicleWeaponDpsNumber(w) {
        if (!w) return null;
        var burst = w.damage && w.damage.burst;
        if (burst != null && burst !== '' && Number(burst) !== 0) return Number(burst);
        var dpsSum = sumDamageTypeMap(w.damage && w.damage.dps);
        if (dpsSum) return dpsSum;
        var modes = w.modes;
        if (Array.isArray(modes)) {
            for (var i = 0; i < modes.length; i++) {
                var m = modes[i];
                if (m && m.damage_per_second != null && Number(m.damage_per_second) !== 0) {
                    return Number(m.damage_per_second);
                }
            }
        }
        if (burst != null && burst !== '') return Number(burst);
        return null;
    }


    function formatVehicleWeaponShotDamage(w) {
        if (!w) return null;
        var n = personalWeaponShotDamageNumber(w);
        if (n != null && Number.isFinite(n) && n !== 0) return formatWikiScalar(n);
        if (vehicleWeaponDpsNumber(w) != null) return null;
        if (n != null && Number.isFinite(n)) return formatWikiScalar(n);
        return null;
    }

    function getMagazineCapacityValue(m) {
        if (!m) return null;
        var cap = m.max_ammo_count != null ? m.max_ammo_count : m.initial_ammo_count;
        if ((cap == null || cap === '' || Number(cap) === 0) && m.max_restock_count != null && Number(m.max_restock_count) !== 0) {
            return m.max_restock_count;
        }
        return cap;
    }

    function nonzeroWikiNum(v) {
        if (v == null || v === '') return null;
        var n = Number(v);
        if (!Number.isFinite(n) || n === 0) return null;
        return v;
    }

    function getPersonalWeaponMagazineCapacity(w, item) {
        if (!w && !item) return null;
        var cap = nonzeroWikiNum(w && (w.magazine_size != null ? w.magazine_size : w.capacity));
        if (cap != null) return cap;
        cap = nonzeroWikiNum(w && w.capacity);
        if (cap != null) return cap;
        var wf = item && item.wiki_fields;
        cap = nonzeroWikiNum(getMagazineCapacityValue(wf && wf.magazine));
        if (cap != null) return cap;
        var ammo = (w && w.ammunition) || (wf && wf.ammunition);
        cap = nonzeroWikiNum(ammo && (ammo.capacity != null ? ammo.capacity : ammo.initial_capacity));
        if (cap != null) return cap;
        return null;
    }

    function rowsFromPersonalWeaponDamages(damages, damagePerShot) {
        var parts = personalWeaponDamagesParts({ damages: damages });
        if (!parts.length) return [];
        var rows = parts
            .map(function (entry, index) {
                var rawName = String(entry.name || entry.type || '').trim();
                var label =
                    PERSONAL_WEAPON_DAMAGE_LABELS[rawName.toLowerCase()] ||
                    wikiFieldLabel(rawName) ||
                    '伤害 ' + (index + 1);
                var val = formatWikiScalar(entry.damage);
                if (val == null) return null;
                return { label: label, value: val };
            })
            .filter(Boolean);
        if (
            rows.length === 1 &&
            damagePerShot != null &&
            Number(damagePerShot) !== 0 &&
            Number(parts[0] && parts[0].damage) === Number(damagePerShot)
        ) {
            return [];
        }
        return rows;
    }

    function rowsFromPersonalWeaponModes(modes, weaponBlock) {
        if (!Array.isArray(modes) || !modes.length) return [];
        var baseRpm =
            weaponBlock && (weaponBlock.rpm != null ? weaponBlock.rpm : weaponBlock.rof);
        var rows = [];
        modes.forEach(function (mode, index) {
            if (!mode || typeof mode !== 'object') return;
            var modeLabel = formatPersonalWeaponModeLabel(mode);
            var multi = modes.length > 1;
            var prefix = multi ? modeLabel + ' · ' : '';

            if (modeLabel) {
                rows.push({
                    label: multi ? '模式 ' + (index + 1) : '开火方式',
                    value: modeLabel,
                });
            }

            var rpm = mode.rpm != null ? mode.rpm : mode.rof;
            if (rpm != null && rpm !== '' && Number(rpm) !== Number(baseRpm)) {
                rows.push({ label: prefix + '射速', value: formatWikiScalar(rpm) + ' 发/分' });
            }
            if (mode.damage_per_second != null && mode.damage_per_second !== '') {
                rows.push({
                    label: prefix + '每秒伤害',
                    value: formatWikiScalar(mode.damage_per_second),
                });
            }
            if (mode.shot_count != null && mode.shot_count !== '') {
                rows.push({
                    label: prefix + '连发数',
                    value: formatWikiScalar(mode.shot_count) + ' 发/点射',
                });
            }
            if (mode.heat_per_shot != null && Number(mode.heat_per_shot) > 0) {
                rows.push({
                    label: prefix + '单发热量',
                    value: formatWikiScalar(mode.heat_per_shot),
                });
            }
            if (mode.cooldown_time != null && Number(mode.cooldown_time) > 0) {
                rows.push({
                    label: prefix + '点射冷却',
                    value: formatWikiScalar(mode.cooldown_time) + ' 秒',
                });
            }
        });
        return dedupeWikiDetailRows(rows);
    }

    function getArmorGforceResistance(item) {
        var wf = (item && item.wiki_fields) || {};
        var a = wf.suit_armor || {};
        if (a.gforce_resistance != null) return Number(a.gforce_resistance);
        if (wf.clothing && wf.clothing.gforce_resistance != null) return Number(wf.clothing.gforce_resistance);
        if (wf.gforce_resistance != null) return Number(wf.gforce_resistance);
        return null;
    }

    function formatGforceSignedDisplay(val) {
        if (val == null || !Number.isFinite(val) || val === 0) return null;
        return formatFixedDecimal2(val * 100) + '%';
    }

    var ARMOR_SLOT_SUBTYPES = {
        Helmet: true,
        Torso: true,
        Legs: true,
        Arms: true,
        Backpack: true,
        Undersuit: true,
    };

    function getArmorSubcategoryRaw(item) {
        var wf = item && item.wiki_fields;
        if (!wf) return '';
        var raw = String(wf.sub_type_label || wf.sub_type || '').trim();
        if (!raw || ARMOR_SLOT_SUBTYPES[raw] || /^FPS\.Armor\./i.test(raw)) return '';
        return raw;
    }

    function formatArmorClassLabel(item) {
        if (isCatalogUiEnglish()) {
            var enClass = String((item && item.class_en) || '').trim();
            if (enClass) return enClass;
            var rawEn = getArmorSubcategoryRaw(item);
            return rawEn || null;
        }
        var raw = getArmorSubcategoryRaw(item);
        if (!raw) {
            var cls = String((item && (item.class_short_zh || item.class_zh)) || '').trim();
            if (/[轻中重]甲/.test(cls)) return cls;
            return null;
        }
        if (ARMOR_CLASS_ZH[raw]) return ARMOR_CLASS_ZH[raw];
        var hit = lookupWikiScalarText(raw);
        if (hit) return hit;
        return formatWikiScalar(raw);
    }

    function formatArmorSlotLabel(item) {
        var armor = item && item.wiki_fields && item.wiki_fields.suit_armor;
        var slot = String((armor && (armor.slot || armor.garment_type || armor.armor_type)) || '').trim();
        if (isCatalogUiEnglish()) {
            if (slot) return slot;
            return item && item.type ? String(item.type).replace(/^armor_/, '') : null;
        }
        if (slot) {
            if (ARMOR_SLOT_ZH[slot]) return ARMOR_SLOT_ZH[slot];
            var localized = formatWikiScalar(slot);
            if (localized) return localized;
        }
        var typeKey = item && item.type;
        if (typeKey && ARMOR_TYPE_SLOT_FALLBACK[typeKey]) {
            return ARMOR_TYPE_SLOT_FALLBACK[typeKey];
        }
        return null;
    }

    function formatArmorSubcategory(item) {
        return formatArmorClassLabel(item);
    }

    function getWeaponModifierBase(item) {
        var wm = item && item.wiki_fields && item.wiki_fields.weapon_modifier;
        return wm && wm.base ? wm.base : null;
    }

    function getBarrelStabilizer(item) {
        return item && item.wiki_fields && item.wiki_fields.stabilizer;
    }

    function getBarrelWeaponModifier(item) {
        return item && item.wiki_fields && item.wiki_fields.weapon_modifier;
    }

    function getBarrelSpreadMultiplier(item) {
        var stab = getBarrelStabilizer(item);
        if (stab && stab.spread != null && stab.spread !== 1) return Number(stab.spread);
        var spread = getBarrelWeaponModifier(item) && getBarrelWeaponModifier(item).spread;
        if (!spread || typeof spread !== 'object') return null;
        var keys = ['max_multiplier', 'min_multiplier', 'first_attack_multiplier', 'per_attack_multiplier'];
        for (var i = 0; i < keys.length; i++) {
            var val = spread[keys[i]];
            if (val != null && val !== 1) return Number(val);
        }
        return null;
    }

    function getBarrelRecoilMultiplier(item) {
        var stab = getBarrelStabilizer(item);
        if (stab && stab.aim_recoil != null && stab.aim_recoil !== 1) return Number(stab.aim_recoil);
        var recoil = getBarrelWeaponModifier(item) && getBarrelWeaponModifier(item).recoil;
        if (!recoil) return null;
        if (recoil.multiplier != null && recoil.multiplier !== 1) return Number(recoil.multiplier);
        if (recoil.multiplier_change != null && recoil.multiplier_change !== 0) {
            return 1 + Number(recoil.multiplier_change);
        }
        return null;
    }

    function getBarrelDamageMultiplier(item) {
        var base = getWeaponModifierBase(item);
        if (!base) return null;
        if (base.damage_multiplier != null && base.damage_multiplier !== 1) return Number(base.damage_multiplier);
        if (base.damage_change != null && base.damage_change !== 0) return 1 + Number(base.damage_change);
        return null;
    }

    function getBarrelFireRateMultiplier(item) {
        var base = getWeaponModifierBase(item);
        if (!base) return null;
        if (base.fire_rate_multiplier != null && base.fire_rate_multiplier !== 1) return Number(base.fire_rate_multiplier);
        if (base.fire_rate_change != null && base.fire_rate_change !== 0) return 1 + Number(base.fire_rate_change);
        return null;
    }

    function getBarrelSoundMultiplier(item) {
        var base = getWeaponModifierBase(item);
        if (!base) return null;
        if (base.sound_radius_multiplier != null && base.sound_radius_multiplier !== 1) {
            return Number(base.sound_radius_multiplier);
        }
        if (base.sound_radius_change != null && base.sound_radius_change !== 0) {
            return 1 + Number(base.sound_radius_change);
        }
        return null;
    }

    function getBarrelHeatMultiplier(item) {
        var base = getWeaponModifierBase(item);
        if (!base) return null;
        if (base.heat_generation_multiplier != null && base.heat_generation_multiplier !== 1) {
            return Number(base.heat_generation_multiplier);
        }
        if (base.heat_generation_change != null && base.heat_generation_change !== 0) {
            return 1 + Number(base.heat_generation_change);
        }
        return null;
    }

    function getBarrelProjectileSpeedMultiplier(item) {
        var stab = getBarrelStabilizer(item);
        if (stab && stab.projectile_speed != null && stab.projectile_speed !== 1) {
            return Number(stab.projectile_speed);
        }
        var base = getWeaponModifierBase(item);
        if (!base) return null;
        if (base.projectile_speed_multiplier != null && base.projectile_speed_multiplier !== 1) {
            return Number(base.projectile_speed_multiplier);
        }
        if (base.projectile_speed_change != null && base.projectile_speed_change !== 0) {
            return 1 + Number(base.projectile_speed_change);
        }
        return null;
    }

    function getBarrelRecoilDecayMultiplier(item) {
        var recoil = getBarrelWeaponModifier(item) && getBarrelWeaponModifier(item).recoil;
        if (!recoil) return null;
        if (recoil.decay_multiplier != null && recoil.decay_multiplier !== 1) return Number(recoil.decay_multiplier);
        if (recoil.decay_change != null && recoil.decay_change !== 0) return 1 + Number(recoil.decay_change);
        return null;
    }

    function getBarrelAmmoCostMultiplier(item) {
        var base = getWeaponModifierBase(item);
        if (!base) return null;
        if (base.ammo_cost_multiplier != null && base.ammo_cost_multiplier !== 1) {
            return Number(base.ammo_cost_multiplier);
        }
        if (base.ammo_cost_change != null && base.ammo_cost_change !== 0) {
            return 1 + Number(base.ammo_cost_change);
        }
        return null;
    }

    function getBarrelChargeTimeMultiplier(item) {
        var base = getWeaponModifierBase(item);
        if (!base) return null;
        if (base.charge_time_multiplier != null && base.charge_time_multiplier !== 1) {
            return Number(base.charge_time_multiplier);
        }
        if (base.charge_time_change != null && base.charge_time_change !== 0) {
            return 1 + Number(base.charge_time_change);
        }
        return null;
    }

    function barrelPercentCell(val, beneficialWhen) {
        var text = barrelSignedPercent(val);
        return text ? { text: text, tone: barrelEffectTone(val, beneficialWhen) } : null;
    }

    function getPersonalWeaponSoundCoefficient() {
        return 1;
    }

    function getPersonalWeaponRecoilCoefficient() {
        return 1;
    }

    function getMeleeWeaponBlock(item) {
        var wf = item && item.wiki_fields;
        if (!wf) return null;
        if (wf.melee_weapon && typeof wf.melee_weapon === 'object') return wf.melee_weapon;
        return null;
    }

    function getMeleeAttackMode(melee, category) {
        var modes = melee && melee.attack_modes;
        if (!Array.isArray(modes)) return null;
        for (var i = 0; i < modes.length; i++) {
            if (modes[i] && modes[i].category === category) return modes[i];
        }
        return null;
    }

    function getMeleeModeDamage(mode) {
        if (!mode) return null;
        if (mode.damage != null && mode.damage !== '') return mode.damage;
        var dm = mode.damages;
        if (!dm || typeof dm !== 'object') return null;
        if (dm.physical != null && dm.physical !== '') return dm.physical;
        var sum = 0;
        var any = false;
        ['physical', 'energy', 'thermal', 'biochemical', 'distortion', 'stun'].forEach(function (key) {
            if (dm[key] == null || dm[key] === '') return;
            var n = Number(dm[key]);
            if (!Number.isFinite(n)) return;
            sum += n;
            any = true;
        });
        return any && sum > 0 ? sum : null;
    }

    function getMeleeCategoryDamage(item, category) {
        return getMeleeModeDamage(getMeleeAttackMode(getMeleeWeaponBlock(item), category));
    }

    function formatMeleeCategoryDamage(item, category) {
        var damage = getMeleeCategoryDamage(item, category);
        return damage != null ? formatWikiScalar(damage) : null;
    }

    function buildMeleeStatTags(item) {
        var slash = formatMeleeCategoryDamage(item, 'BladeSlash');
        var stab = formatMeleeCategoryDamage(item, 'BladeStab');
        var tags = [];
        if (slash) tags.push({ label: '挥砍', text: slash });
        if (stab) tags.push({ label: '刺击', text: stab });
        return tags;
    }

    function grenadeBlock(item) {
        return item && item.wiki_fields && item.wiki_fields.grenade;
    }

    function readGrenadeDescriptionData(wf, name) {
        var arr = wf && wf.description_data;
        if (!Array.isArray(arr)) return null;
        var target = String(name || '').toLowerCase();
        for (var i = 0; i < arr.length; i++) {
            if (String(arr[i].name || '').toLowerCase() === target) return arr[i].value || null;
        }
        return null;
    }

    function formatGrenadeDamageType(item) {
        var wf = item && item.wiki_fields;
        if (!wf) return null;
        var fromDesc = readGrenadeDescriptionData(wf, 'Damage Type');
        if (fromDesc) return formatWikiScalar(fromDesc);
        var g = wf.grenade;
        return g && g.damage_type ? formatWikiScalar(g.damage_type) : null;
    }

    function formatGrenadeDamage(item) {
        var g = grenadeBlock(item);
        return g && g.damage != null && g.damage !== '' ? formatWikiScalar(g.damage) : null;
    }

    function formatGrenadeAreaOfEffect(item) {
        var wf = item && item.wiki_fields;
        if (!wf) return null;
        var fromDesc = readGrenadeDescriptionData(wf, 'Area of Effect');
        if (fromDesc) return formatWikiScalar(fromDesc);
        var g = wf.grenade;
        if (g && g.area_of_effect != null && g.area_of_effect !== '') {
            return formatWikiScalar(g.area_of_effect) + ' m';
        }
        return null;
    }

    function formatGrenadeSubtype(item) {
        var wf = item && item.wiki_fields;
        if (!wf) return null;
        var label = wf.sub_type_label || wf.sub_type;
        return label ? formatWikiScalar(label) : null;
    }

    function rowsFromGrenadeParams(item) {
        var wf = (item && item.wiki_fields) || {};
        var g = wf.grenade || {};
        var rows = [];
        var dmgType = formatGrenadeDamageType(item);
        if (dmgType) rows.push({ label: '伤害类型', value: dmgType });
        var damage = formatGrenadeDamage(item);
        if (damage) rows.push({ label: '伤害', value: damage });
        var aoe = formatGrenadeAreaOfEffect(item);
        if (aoe) rows.push({ label: '作用范围', value: aoe });
        if (g.aoe) {
            var min = g.aoe.min != null ? g.aoe.min : g.aoe.minimum;
            var max = g.aoe.max != null ? g.aoe.max : g.aoe.maximum;
            if (max != null && max !== '') {
                if (min != null && min !== '' && min !== max) {
                    rows.push({
                        label: '爆炸半径',
                        value: formatWikiScalar(min) + ' – ' + formatWikiScalar(max) + ' m',
                    });
                } else {
                    rows.push({ label: '爆炸半径', value: formatWikiScalar(max) + ' m' });
                }
            }
        }
        return rows;
    }

    function rowsFromMeleeAttackModes(melee) {
        if (!melee || !Array.isArray(melee.attack_modes)) return [];
        var rows = [];
        melee.attack_modes.forEach(function (mode) {
            if (!mode) return;
            var cat = String(mode.category || '').trim();
            var catLabel = meleeAttackCategoryDisplayLabel(cat);
            var damage = getMeleeModeDamage(mode);
            if (damage != null && damage !== '') {
                rows.push({
                    label: catLabel + (isCatalogUiEnglish() ? ' damage' : '伤害'),
                    value: formatWikiScalar(damage),
                });
            }
            if (mode.attack_impulse != null && mode.attack_impulse !== '') {
                rows.push({
                    label: catLabel + (isCatalogUiEnglish() ? ' impulse' : '冲量'),
                    value: formatWikiScalar(mode.attack_impulse),
                });
            }
            if (mode.damages && typeof mode.damages === 'object') {
                Object.keys(mode.damages).forEach(function (key) {
                    var val = mode.damages[key];
                    if (val == null || val === '' || val === 0) return;
                    rows.push({
                        label: catLabel + ' · ' + wikiFieldLabel(key, 'weapon_melee'),
                        value: formatWikiScalar(val),
                    });
                });
            }
        });
        return dedupeWikiDetailRows(rows);
    }

    function formatBarrelDamageDisplay(item) {
        var base = getWeaponModifierBase(item);
        if (base) {
            if (base.damage_change != null && base.damage_change !== 0) {
                return formatWikiFieldDisplay('damage_change', base.damage_change);
            }
            if (base.damage_multiplier != null && base.damage_multiplier !== 1) {
                return formatWikiScalar(base.damage_multiplier);
            }
        }
        var wm = item.wiki_fields && item.wiki_fields.weapon_modifier;
        if (wm && wm.recoil && wm.recoil.multiplier_change != null && wm.recoil.multiplier_change !== 0) {
            return formatWikiFieldDisplay('multiplier_change', wm.recoil.multiplier_change);
        }
        return null;
    }

    function rowsFromMagazineDamage(item) {
        var ammo = item.wiki_fields && item.wiki_fields.ammunition;
        if (!ammo) return [];
        if (Array.isArray(ammo.impact_damage) && ammo.impact_damage.length) {
            return rowsFromPersonalWeaponDamages(ammo.impact_damage);
        }
        var map = ammo.impact_damage_map;
        if (map && typeof map === 'object') {
            return Object.keys(map)
                .filter(function (key) {
                    return map[key] != null && map[key] !== '';
                })
                .map(function (key) {
                    return {
                        label: wikiFieldLabel(key, 'magazine'),
                        value: formatWikiScalar(map[key]),
                    };
                });
        }
        return [];
    }

    function rowsFromIronsightAttachment(item) {
        var wf = item.wiki_fields || {};
        var rows = rowsFromWikiObject(wf.iron_sight, [
            'zoom_scale',
            'zoom_time_scale',
            'zoom_time_change',
            'max_range',
            'default_range',
            'range_increment',
            'auto_zeroing_time',
        ], 'attachment_ironsight');
        var aim = wf.weapon_modifier && wf.weapon_modifier.aim;
        if (aim) {
            rows = rows.concat(
                rowsFromWikiObject(aim, ['second_zoom_scale', 'hide_weapon_in_ads', 'fstop_multiplier'], 'attachment_ironsight')
            );
        }
        return dedupeWikiDetailRows(rows);
    }

    function appendBarrelModifierRows(rows, wm) {
        if (!wm) return rows;
        if (wm.base) {
            rows = rows.concat(
                rowsFromWikiObject(
                    wm.base,
                    [
                        'muzzle_flash_multiplier',
                        'muzzle_flash_change',
                        'damage_multiplier',
                        'damage_change',
                        'sound_radius_multiplier',
                        'sound_radius_change',
                        'fire_rate_multiplier',
                        'fire_rate_change',
                        'projectile_speed_multiplier',
                        'projectile_speed_change',
                        'heat_generation_multiplier',
                        'heat_generation_change',
                        'ammo_cost_multiplier',
                        'charge_time_multiplier',
                    ],
                    'attachment_barrel'
                )
            );
        }
        if (wm.recoil) {
            rows = rows.concat(
                rowsFromWikiObject(
                    wm.recoil,
                    ['multiplier', 'multiplier_change', 'decay_multiplier', 'decay_change'],
                    'attachment_barrel'
                )
            );
        }
        return rows;
    }

    function pushBarrelEffect(rows, label, mult, beneficialWhen) {
        var text = barrelSignedPercent(mult);
        if (!text) return;
        rows.push({ label: label, value: text, tone: barrelEffectTone(mult, beneficialWhen) });
    }

    function rowsFromBarrelAttachment(item) {
        var rows = [];
        var base = getWeaponModifierBase(item) || {};
        pushBarrelEffect(rows, '伤害', getBarrelDamageMultiplier(item), 'higher');
        pushBarrelEffect(rows, '射速', getBarrelFireRateMultiplier(item), 'higher');
        pushBarrelEffect(rows, '后坐力', getBarrelRecoilMultiplier(item), 'lower');
        pushBarrelEffect(rows, '后坐力恢复', getBarrelRecoilDecayMultiplier(item), 'higher');
        pushBarrelEffect(rows, '散布', getBarrelSpreadMultiplier(item), 'lower');
        pushBarrelEffect(rows, '声响范围', getBarrelSoundMultiplier(item), 'lower');
        pushBarrelEffect(rows, '枪口焰', base.muzzle_flash_multiplier, 'lower');
        pushBarrelEffect(rows, '弹速', getBarrelProjectileSpeedMultiplier(item), 'higher');
        pushBarrelEffect(rows, '热量', getBarrelHeatMultiplier(item), 'lower');
        pushBarrelEffect(rows, '弹药消耗', getBarrelAmmoCostMultiplier(item), 'lower');
        pushBarrelEffect(rows, '充能时间', getBarrelChargeTimeMultiplier(item), 'lower');
        return rows;
    }

    function rowsFromBottomAttachment(item) {
        var wf = item.wiki_fields || {};
        var rows = rowsFromWikiObject(wf.laser_pointer, ['range'], 'attachment_bottom');
        var wm = wf.weapon_modifier;
        if (wm && wm.spread) {
            rows = rows.concat(
                rowsFromWikiObject(
                    wm.spread,
                    ['min_change', 'max_change', 'first_attack_change', 'per_attack_change', 'decay_change'],
                    'attachment_bottom'
                )
            );
        } else if (wm) {
            rows = rows.concat(
                rowsFromWikiObject(
                    wm,
                    ['activate_on_attach', 'ignore_wear', 'damage_multiplier', 'fire_rate_multiplier', 'sound_radius_multiplier'],
                    'attachment_bottom'
                )
            );
        }
        return dedupeWikiDetailRows(rows);
    }

    function rowsFromUtilityAttachment(item) {
        var rows = [];
        var kind = getUtilityAttachmentKind(item);
        if (kind) rows.push({ label: '附件类型', value: kind });
        var pos = item && item.wiki_fields && item.wiki_fields.position;
        if (pos) {
            var posText = String(pos);
            if (/^utility$/i.test(posText)) posText = '实用配件';
            else if (/^underbarrel$/i.test(posText)) posText = '下挂';
            else if (/^barrel$/i.test(posText)) posText = '枪口';
            else posText = formatWikiScalar(pos);
            rows.push({ label: '安装位', value: posText });
        }
        var wm = item.wiki_fields && item.wiki_fields.weapon_modifier;
        if (wm) {
            var modRows = rowsFromWikiObject(
                wm,
                [
                    'damage_multiplier',
                    'fire_rate_multiplier',
                    'projectile_speed_multiplier',
                    'heat_generation_multiplier',
                    'ammo_cost_multiplier',
                    'sound_radius_multiplier',
                    'charge_time_multiplier',
                ],
                'attachment_utility'
            ).filter(function (row) {
                if (!row || row.value == null) return false;
                var raw = String(row.value).replace(/[^\d.+-]/g, '');
                var n = Number(raw);
                return !(Number.isFinite(n) && Math.abs(n - 1) < 0.0005);
            });
            rows = rows.concat(modRows);
        }
        return dedupeWikiDetailRows(rows);
    }

    function rowsFromMissileAttachment(item) {
        var wf = item.wiki_fields || {};
        var rows = [];
        if (item.size_label || item.size) {
            rows.push({ label: '尺寸', value: formatWikiScalar(item.size_label || item.size) });
        }
        var sub = wf.sub_type_label || wf.sub_type;
        if (sub) rows.push({ label: '子类型', value: formatWikiScalar(sub) });
        return rows;
    }

    function inferFpsEquipmentGroup(typeKey) {
        var key = String(typeKey || '');
        if (key.indexOf('weapon_') === 0) return 'fps_weapon';
        if (key.indexOf('armor_') === 0) return 'fps_armor';
        if (key === 'magazine' || key.indexOf('attachment_') === 0) return 'fps_magazine';
        return '';
    }


    var DETAIL_HIGHLIGHT_LABELS = {
        ship_weapon: {
            武器类型: true,
            能量: true,
            畸变: true,
            击晕: true,
            物理: true,
            热能: true,
            生化: true,
            冲击: true,
        },
        ship_missile: {
            信号类型: true,
            能量: true,
            畸变: true,
            击晕: true,
            物理: true,
            热能: true,
            生化: true,
            冲击: true,
        },
        fps_weapon: {
            单发伤害: true,
            射速: true,
            '射速 RPM': true,
            弹匣容量: true,
            武器类型: true,
            能量: true,
            畸变: true,
            击晕: true,
            物理: true,
            热能: true,
            生化: true,
            冲击: true,
        },
        fps_armor: {
            护甲等级: true,
            部位: true,
        },
        fps_magazine: {
            最大弹药: true,
            弹速: true,
            放大倍率: true,
            最大射程: true,
            伤害修正: true,
            声响系数: true,
            散布: true,
        },
        armor_backpack: {
            质量: true,
            储物容量: true,
        },
    };

    function pruneDetailSectionsForItem(item, sections) {
        var fpsGroup = inferFpsEquipmentGroup(item && item.type);
        var skip =
            (item && DETAIL_HIGHLIGHT_LABELS[item.type]) ||
            DETAIL_HIGHLIGHT_LABELS[fpsGroup] ||
            (item && item.type === 'armor_backpack' ? DETAIL_HIGHLIGHT_LABELS.armor_backpack : null);
        if (!skip) return sections;
        return sections
            .map(function (section) {
                var rows = (section.rows || []).filter(function (row) {
                    return row && row.label && !skip[row.label];
                });
                return rows.length ? { title: section.title, rows: rows } : null;
            })
            .filter(Boolean);
    }

    function rowsFromWikiObject(obj, fieldOrder, itemType, nestedKey) {
        var rows = [];
        if (!obj || typeof obj !== 'object') return rows;
        var keys = fieldOrder && fieldOrder.length ? fieldOrder : Object.keys(obj);
        var seenLabels = Object.create(null);
        keys.forEach(function (key) {
            if (shouldSkipRawWikiKey(key, obj)) return;
            if (shouldSkipDuplicateWikiKey(key, obj)) return;
            if (key === 'power_transfer' && Number(obj[key]) === 0) return;
            if (key === 'mining_laser_power' && obj.laser_power) return;
            var row = buildRowForWikiField(obj, key, itemType, nestedKey);
            if (!row) return;
            if (seenLabels[row.label]) return;
            seenLabels[row.label] = true;
            rows.push(row);
        });
        return rows;
    }

    var MODULE_MODIFIER_LIST_ORDER = [
        'overcharge_rate',
        'shatter_damage',
        'optimal_charge_rate',
        'optimal_charge_window_size',
        'all_charge_rates',
        'inert_materials',
    ];

    var MINING_LASER_MODIFIER_ORDER = [
        'laser_instability',
        'optimal_charge_window_size',
        'resistance',
        'optimal_charge_rate',
        'inert_materials',
        'all_charge_rates',
        'overcharge_rate',
        'shatter_damage',
    ];

    var MINING_MODIFIER_META = {
        laser_instability: { label: '不稳定性', labelEn: 'Instability', beneficialWhen: 'negative' },
        optimal_charge_window_size: { label: '最佳窗口', labelEn: 'Optimal window', beneficialWhen: 'positive' },
        resistance: { label: '抗性', labelEn: 'Resistance', beneficialWhen: 'negative' },
        optimal_charge_rate: { label: '充能速率', labelEn: 'Charge rate', beneficialWhen: 'positive' },
        cluster_factor: { label: '富集系数', labelEn: 'Cluster factor', beneficialWhen: 'positive' },
        inert_materials: { label: '惰性材料过滤', labelEn: 'Inert filtering', beneficialWhen: 'negative', displayInvert: true },
        all_charge_rates: { label: '全部充能速率', labelEn: 'All charge rates', beneficialWhen: 'positive' },
        overcharge_rate: { label: '过载速率', labelEn: 'Overcharge rate', beneficialWhen: 'positive' },
        shatter_damage: { label: '碎裂伤害', labelEn: 'Shatter damage', beneficialWhen: 'positive' },
    };

    function isCatalogUiEnglish() {
        return typeof global !== 'undefined' && global.USS_CATALOG_UI_LANG === 'us';
    }

    var WIKI_TABLE_COLUMN_LABEL_EN = {
        激光类型: 'Laser type',
        最佳距离: 'Optimal range',
        最大距离: 'Max range',
        距离: 'Range',
        开采吞吐: 'Extraction throughput',
        模组槽: 'Module slots',
        功率传输: 'Power transfer',
        不稳定性: 'Instability',
        最佳窗口: 'Optimal window',
        抗性: 'Resistance',
        充能速率: 'Charge rate',
        惰性过滤: 'Inert filtering',
        持续时间: 'Duration',
        采矿激光功率: 'Mining laser power',
        导弹数: 'Missile count',
        导弹尺寸: 'Missile size',
        速度: 'SCM',
        加力: 'Boost',
        后推: 'Boost back',
        俯仰: 'Pitch',
        偏航: 'Yaw',
        滚转: 'Roll',
    };

    function getWikiColumnDisplayLabel(col, key) {
        if (!col) {
            key = key || '';
            return key.replace(/^wiki_/, '').replace(/_/g, ' ');
        }
        if (!isCatalogUiEnglish()) return col.label || col.key || key || '';
        if (col.label_en) return col.label_en;
        if (col.label && WIKI_TABLE_COLUMN_LABEL_EN[col.label]) return WIKI_TABLE_COLUMN_LABEL_EN[col.label];
        var k = col.key || key || '';
        return k.replace(/^wiki_[a-z]+_/, '').replace(/_/g, ' ') || col.label || k;
    }

    function miningModifierDisplayLabel(key, meta) {
        var m = meta || MINING_MODIFIER_META[key] || {};
        if (isCatalogUiEnglish()) return m.labelEn || m.label || wikiFieldLabel(key);
        return m.label || wikiFieldLabel(key);
    }

    function getModuleModifierMap(item) {
        var m = item && item.wiki_fields && item.wiki_fields.mining_modifier;
        return m && m.modifier_map;
    }

    var MINING_LOC_MODIFIER_SIGNALS = {
        optimal_charge_window_size: function (desc) {
            return /充能绿区范围|最佳充能窗口大小|最佳充能窗口(?!充)/.test(desc);
        },
        optimal_charge_rate: function (desc) {
            return /充能绿区充能速率|最佳充能窗口充能速率|绿区充能速率/.test(desc);
        },
        all_charge_rates: function (desc) {
            return /总充能速率/.test(desc);
        },
        resistance: function (desc) {
            return /开采抗性/.test(desc);
        },
        laser_instability: function (desc) {
            return /激光不稳定性|(?:^|\n)不稳定性：/.test(desc);
        },
        inert_materials: function (desc) {
            return /惰性物质/.test(desc);
        },
        overcharge_rate: function (desc) {
            return /过载速率/.test(desc);
        },
        shatter_damage: function (desc) {
            return /爆裂伤害/.test(desc);
        },
    };

    function normalizeMiningLaserClient(ml) {
        if (!ml) return ml;
        var lp = ml.laser_power;
        var minP = lp && (lp.min != null ? lp.min : lp.minimum);
        var maxP = lp && (lp.max != null ? lp.max : lp.maximum);
        var pt = Number(ml.power_transfer);
        if (Number.isFinite(pt) && pt > 5 && maxP > 0 && Math.abs(pt - maxP) < 0.001 && minP != null) {
            ml.power_transfer = Math.round((Number(minP) / Number(maxP)) * 1000) / 1000;
        }
        var thr = Number(ml.extraction_throughput);
        var extLp = Number(ml.extraction_laser_power);
        var maxPNum = maxP != null ? Number(maxP) : NaN;
        if (
            Number.isFinite(thr) &&
            (thr > 50 ||
                (Number.isFinite(extLp) && Math.abs(thr - extLp) < 0.001) ||
                (Number.isFinite(maxPNum) && maxPNum > 100 && thr >= maxPNum * 0.35))
        ) {
            delete ml.extraction_throughput;
        }
        var opt = Number(ml.optimal_range);
        var maxR = Number(ml.maximum_range);
        if (Number.isFinite(opt) && Number.isFinite(maxR) && maxR < opt * 1.5) {
            ml.maximum_range = opt * 3;
        }
        return ml;
    }

    var MODULE_POWER_ROW_SOURCE = {
        POWER_MODIFIER: 'mining_modifier.power_modifier',
        EXTRACTION_LASER_POWER_DESC: 'description.Extraction Laser Power',
    };

    function modulePowerRowBySource(item, source) {
        var rows = moduleDescribedPowerRows(item);
        for (var i = 0; i < rows.length; i++) {
            if (rows[i] && rows[i].source === source) return rows[i];
        }
        return null;
    }

    function applyMiningLaserFromOfficialDesc(ml, desc) {
        if (!ml || !desc) return ml;
        var text = String(desc);
        var powerM = text.match(/采矿激光功率[：:]\s*([\d,.]+)\s*[-–—~]\s*([\d,.]+)/);
        if (powerM) {
            var min = Number(String(powerM[1]).replace(/,/g, ''));
            var max = Number(String(powerM[2]).replace(/,/g, ''));
            if (Number.isFinite(min) && Number.isFinite(max)) {
                ml.laser_power = { min: min, max: max, minimum: min, maximum: max };
            }
        }
        var optM = text.match(/最佳距离[：:]\s*([\d,.]+)\s*米/);
        var maxM = text.match(/最大距离[：:]\s*([\d,.]+)\s*米/);
        if (optM) ml.optimal_range = Number(String(optM[1]).replace(/,/g, ''));
        if (maxM) ml.maximum_range = Number(String(maxM[1]).replace(/,/g, ''));
        var mm = ml.modifier_map;
        if (mm) {
            Object.keys(mm).forEach(function (key) {
                var probe = MINING_LOC_MODIFIER_SIGNALS[key];
                if (probe && !probe(text)) delete mm[key];
            });
        }
        return ml;
    }

    function getMiningLaserBlock(item) {
        var src = item && item.wiki_fields && item.wiki_fields.mining_laser;
        if (!src) return null;
        if (item.__miningLaserDisplay) return item.__miningLaserDisplay;
        var ml = JSON.parse(JSON.stringify(src));
        if (ml.modifier_map) ml.modifier_map = Object.assign({}, ml.modifier_map);
        var desc = item.mining_official_desc || '';
        applyMiningLaserFromOfficialDesc(ml, desc);
        if (ml.modifier_map && ml.optimal_range != null && ml.modifier_map.optimal_charge_window_size != null) {
            if (
                Math.abs(Number(ml.modifier_map.optimal_charge_window_size) - Number(ml.optimal_range)) < 0.001
            ) {
                delete ml.modifier_map.optimal_charge_window_size;
            }
        }
        if (ml.modifier_map && ml.modifier_map.optimal_charge_rate != null && ml.modifier_map.all_charge_rates != null) {
            var descText = desc || '';
            if (!MINING_LOC_MODIFIER_SIGNALS.all_charge_rates(descText)) {
                delete ml.modifier_map.all_charge_rates;
            }
        }
        normalizeMiningLaserClient(ml);
        item.__miningLaserDisplay = ml;
        return ml;
    }

    function getMiningLaserModifierMap(item) {
        var m = getMiningLaserBlock(item);
        return m && m.modifier_map;
    }

    function formatMiningModifierPercent(key, val) {
        if (val == null || val === '' || !Number.isFinite(Number(val))) return null;
        var meta = MINING_MODIFIER_META[key] || { label: wikiFieldLabel(key) };
        var displayLabel = miningModifierDisplayLabel(key, meta);
        var num = Number(val);
        var displayNum = meta.displayInvert ? Math.abs(num) : num;
        if (displayNum === 0) return null;
        var formatted = formatFixedDecimal2(displayNum);
        if (formatted == null) return null;
        var text =
            (displayNum > 0 ? '+' : displayNum < 0 ? '' : '') + formatted + '%';
        var beneficialWhen = meta.beneficialWhen || 'positive';
        var isGood =
            beneficialWhen === 'negative'
                ? num < 0
                : beneficialWhen === 'positive'
                  ? num > 0
                  : num === 0;
        var tone = num === 0 ? 'neutral' : isGood ? 'good' : 'bad';
        return { label: displayLabel, text: text, tone: tone, raw: num };
    }

    function modifierCellFromMap(map, key) {
        if (!map || map[key] == null || map[key] === '') return null;
        var tag = formatMiningModifierPercent(key, map[key]);
        if (!tag || tag.tone === 'neutral') return null;
        return { text: tag.text, tone: tag.tone };
    }

    function miningModifierCell(item, key) {
        return modifierCellFromMap(getMiningLaserModifierMap(item), key);
    }

    function moduleDescribedPowerRows(item) {
        var rows = [];
        var block = item && item.wiki_fields && item.wiki_fields.mining_modifier;
        var power = block && block.power_modifier;
        if (power != null && power !== '' && Number(power) !== 0) {
            var pct = Number(power) * 100;
            var text = (pct > 0 ? '+' : '') + formatFixedDecimal2(pct) + '%';
            rows.push({
                source: MODULE_POWER_ROW_SOURCE.POWER_MODIFIER,
                label: isCatalogUiEnglish() ? 'mining laser power' : '采矿激光功率',
                value: text,
                text: text,
                tone: pct > 0 ? 'good' : pct < 0 ? 'bad' : 'neutral',
            });
        }
        var desc = (item && item.wiki_fields && item.wiki_fields.description_data) || [];
        desc.forEach(function (row) {
            if (!row || !row.name) return;
            if (row.name !== 'Extraction Laser Power') return;
            var absolute = parseFloat(row.value);
            if (!Number.isFinite(absolute) || absolute === 100) return;
            var delta = absolute - 100;
            var shown = (delta > 0 ? '+' : '') + formatFixedDecimal2(delta) + '%';
            rows.push({
                source: MODULE_POWER_ROW_SOURCE.EXTRACTION_LASER_POWER_DESC,
                label: isCatalogUiEnglish() ? String(row.name) : '开采激光功率',
                value: shown,
                text: shown,
                tone: delta > 0 ? 'good' : 'bad',
            });
        });
        return rows;
    }

    function moduleModifierCell(item, key) {
        return modifierCellFromMap(getModuleModifierMap(item), key);
    }

    function chargeRateModifierCell(map, opts) {
        if (!map) return null;
        var preferOptimal = !(opts && opts.preferAllChargeRates);
        var opt = map.optimal_charge_rate;
        var all = map.all_charge_rates;
        var key;
        if (
            preferOptimal &&
            opt != null &&
            opt !== '' &&
            Number.isFinite(Number(opt)) &&
            Number(opt) !== 0
        ) {
            key = 'optimal_charge_rate';
        } else if (all != null && all !== '' && Number(all) !== 0) {
            key = 'all_charge_rates';
        } else {
            key = 'optimal_charge_rate';
        }
        return modifierCellFromMap(map, key);
    }

    function buildMiningModifierTags(item, typeKey) {
        var map =
            typeKey === 'ship_module' || typeKey === 'mining_gadget'
                ? getModuleModifierMap(item)
                : typeKey === 'mining_laser'
                  ? getMiningLaserModifierMap(item)
                  : null;
        if (!map) return [];
        var order =
            typeKey === 'mining_laser'
                ? MINING_LASER_MODIFIER_ORDER
                : typeKey === 'mining_gadget'
                  ? [
                        'laser_instability',
                        'optimal_charge_window_size',
                        'resistance',
                        'optimal_charge_rate',
                        'cluster_factor',
                        'inert_materials',
                        'all_charge_rates',
                        'overcharge_rate',
                        'shatter_damage',
                    ]
                  : MODULE_MODIFIER_LIST_ORDER.concat(['resistance', 'laser_instability']);
        var tags = [];
        var seen = Object.create(null);
        order.forEach(function (key) {
            if (seen[key]) return;
            seen[key] = true;
            if (map[key] == null || map[key] === '') return;
            if (key === 'all_charge_rates' && map.optimal_charge_rate != null) return;
            var tag = formatMiningModifierPercent(key, map[key]);
            if (tag) tags.push(tag);
        });
        return tags;
    }

    function barrelSignedPercent(mult) {
        if (mult == null || mult === '') return null;
        var n = Number(mult);
        if (!Number.isFinite(n) || Math.abs(n - 1) < 0.0005) return null;
        var pct = Math.round((n - 1) * 1000) / 10;
        var body = pct % 1 === 0 ? String(pct) : pct.toFixed(1);
        return (pct > 0 ? '+' : '') + body + '%';
    }

    function barrelEffectTone(mult, beneficialWhen) {
        var n = Number(mult);
        if (!Number.isFinite(n) || n === 1) return 'neutral';
        if (beneficialWhen === 'lower') return n < 1 ? 'good' : 'bad';
        return n > 1 ? 'good' : 'bad';
    }

    function formatBarrelStatTag(label, num, beneficialWhen) {
        if (num == null || num === '' || !Number.isFinite(Number(num))) return null;
        var text = barrelSignedPercent(num);
        if (!text) return null;
        return { label: label, text: text, tone: barrelEffectTone(num, beneficialWhen), raw: Number(num) };
    }

    function formatBarrelDamageTag(item) {
        var base = getWeaponModifierBase(item);
        if (base) {
            if (base.damage_change != null && base.damage_change !== 0) {
                return formatBarrelStatTag('伤害', 1 + Number(base.damage_change), 'higher');
            }
            if (base.damage_multiplier != null && base.damage_multiplier !== 1) {
                return formatBarrelStatTag('伤害', base.damage_multiplier, 'higher');
            }
        }
        return null;
    }

    function formatBarrelFireRateTag(item) {
        var base = getWeaponModifierBase(item);
        if (base) {
            if (base.fire_rate_change != null && base.fire_rate_change !== 0) {
                return formatBarrelStatTag('射速', 1 + Number(base.fire_rate_change), 'higher');
            }
            if (base.fire_rate_multiplier != null && base.fire_rate_multiplier !== 1) {
                return formatBarrelStatTag('射速', base.fire_rate_multiplier, 'higher');
            }
        }
        return null;
    }

    function buildBarrelModifierTags(item) {
        var tags = [];
        var seen = Object.create(null);
        function pushTag(tag) {
            if (!tag || seen[tag.label]) return;
            seen[tag.label] = true;
            tags.push(tag);
        }

        pushTag(formatBarrelDamageTag(item));
        pushTag(formatBarrelFireRateTag(item));

        var stab = getBarrelStabilizer(item);
        if (stab) {
            pushTag(formatBarrelStatTag('散布', stab.spread, 'lower'));
            pushTag(formatBarrelStatTag('后坐力', stab.aim_recoil, 'lower'));
        }

        var spreadMult = getBarrelSpreadMultiplier(item);
        if (spreadMult != null && (!stab || stab.spread == null || stab.spread === 1)) {
            pushTag(formatBarrelStatTag('散布', spreadMult, 'lower'));
        }

        var wm = item && item.wiki_fields && item.wiki_fields.weapon_modifier;
        if (wm && wm.recoil) {
            if (wm.recoil.multiplier != null && wm.recoil.multiplier !== 1) {
                pushTag(formatBarrelStatTag('后坐力', wm.recoil.multiplier, 'lower'));
            } else if (wm.recoil.multiplier_change != null && wm.recoil.multiplier_change !== 0) {
                var rc = Number(wm.recoil.multiplier_change);
                pushTag({
                    label: '后坐力修正',
                    text: formatWikiFieldDisplay('multiplier_change', rc),
                    tone: rc > 0 ? 'bad' : 'good',
                    raw: rc,
                });
            }
        }

        var base = getWeaponModifierBase(item);
        if (base && base.sound_radius_multiplier != null && base.sound_radius_multiplier !== 1) {
            pushTag(formatBarrelStatTag('声响', base.sound_radius_multiplier, 'lower'));
        }
        if (base && base.muzzle_flash_multiplier != null && base.muzzle_flash_multiplier !== 1) {
            pushTag(formatBarrelStatTag('枪口焰', base.muzzle_flash_multiplier, 'lower'));
        }
        pushTag(formatBarrelStatTag('热量', getBarrelHeatMultiplier(item), 'lower'));
        pushTag(formatBarrelStatTag('弹速', getBarrelProjectileSpeedMultiplier(item), 'higher'));
        pushTag(formatBarrelStatTag('后坐力恢复', getBarrelRecoilDecayMultiplier(item), 'higher'));

        return tags;
    }

    var MINING_MODIFIER_TAGS_PER_ROW = 3;

    function renderMiningModifierTagsMarkup(tags, escapeText) {
        if (!tags || !tags.length) return '';
        var esc =
            escapeText ||
            function (s) {
                return String(s || '');
            };
        var rows = [];
        for (var i = 0; i < tags.length; i += MINING_MODIFIER_TAGS_PER_ROW) {
            rows.push(tags.slice(i, i + MINING_MODIFIER_TAGS_PER_ROW));
        }
        return (
            '<span class="sc-mining-mod-tags">' +
            rows
                .map(function (row) {
                    return (
                        '<span class="sc-mining-mod-tags-row">' +
                        row
                            .map(function (tag) {
                                return (
                                    '<span class="sc-loc-level sc-mining-mod-tag sc-mining-mod-tag--' +
                                    tag.tone +
                                    '">' +
                                    '<span class="sc-mining-mod-tag__label">' +
                                    esc(tag.label) +
                                    '</span>' +
                                    '<span class="sc-mining-mod-tag__value">' +
                                    esc(tag.text) +
                                    '</span></span>'
                                );
                            })
                            .join('') +
                        '</span>'
                    );
                })
                .join('') +
            '</span>'
        );
    }

    function makeModuleModifierColumn(key, mapGetter) {
        return {
            key: 'wiki_mod_' + key,
            label: (MINING_MODIFIER_META[key] && MINING_MODIFIER_META[key].label) || wikiFieldLabel(key),
            get: function (item) {
                var map = mapGetter(item);
                var val = map && map[key];
                if (val == null || val === '') return null;
                var tag = formatMiningModifierPercent(key, val);
                return tag ? tag.text : null;
            },
        };
    }

    function flattenWikiFields(obj, prefix) {
        var rows = [];
        if (!obj || typeof obj !== 'object') return rows;
        Object.keys(obj).forEach(function (key) {
            if (SKIP_DETAIL_KEYS[key]) return;
            if (shouldSkipRawWikiKey(key, obj)) return;
            if (shouldSkipDuplicateWikiKey(key, obj)) return;
            var val = obj[key];
            if (val == null || val === '') return;
            if (Array.isArray(val)) return;
            var label = wikiFieldLabel(key);
            if (typeof val === 'object') {
                rows.push.apply(rows, flattenWikiFields(val, prefix ? prefix + ' · ' + label : label));
            } else {
                var display = formatWikiFieldDisplay(key, val);
                if (display == null) return;
                rows.push({ label: prefix ? prefix + ' · ' + label : label, value: display });
            }
        });
        return dedupeWikiDetailRows(rows);
    }

    function shieldBlock(item) {
        return item && item.wiki_fields && item.wiki_fields.shield;
    }

    var WIKI_TABLE_COLUMNS = {
        shield: [
            POWER_USAGE_COLUMN,
            {
                key: 'wiki_sh_hp',
                label: '护盾容量',
                get: function (item) {
                    var s = shieldBlock(item);
                    return s ? formatWikiScalar(s.max_health || s.max_shield_health) : null;
                },
            },
            {
                key: 'wiki_sh_regen',
                label: '回复速率',
                get: function (item) {
                    var s = shieldBlock(item);
                    return s && s.regen_rate != null ? formatWikiScalar(s.regen_rate) + '/s' : null;
                },
            },
            {
                key: 'wiki_sh_time',
                label: '回复时间',
                get: function (item) {
                    var s = shieldBlock(item);
                    return s ? formatWikiScalar(s.regen_time) : null;
                },
            },
        ],
        cooling: [
            POWER_USAGE_COLUMN,
            {
                key: 'wiki_cool_seg',
                label: '冷却段',
                get: function (item) {
                    var c = item.wiki_fields && item.wiki_fields.cooler;
                    return c ? formatWikiScalar(c.coolant_segment_generation) : null;
                },
            },
        ],
        power: [
            {
                key: 'wiki_pwr_seg',
                label: '电力段',
                get: function (item) {
                    var p = item.wiki_fields && item.wiki_fields.power_plant;
                    return p ? formatWikiScalar(p.power_segment_generation) : null;
                },
            },
        ],
        quantum: [
            POWER_USAGE_COLUMN,
            {
                key: 'wiki_q_speed',
                label: '驱动速度',
                get: function (item) {
                    var q = item.wiki_fields && item.wiki_fields.quantum_drive;
                    var jump = q && q.standard_jump;
                    return jump ? formatWikiScalar(jump.drive_speed_formatted || jump.drive_speed) : null;
                },
                sortGet: function (item) {
                    var q = item.wiki_fields && item.wiki_fields.quantum_drive;
                    var jump = q && q.standard_jump;
                    var v = jump && jump.drive_speed;
                    return v != null && Number.isFinite(Number(v)) ? Number(v) : null;
                },
            },
            {
                key: 'wiki_q_10gm',
                label: '10 Gm 航行时间',
                get: function (item) {
                    return formatQuantumTravel10Gm(item);
                },
                sortGet: function (item) {
                    return quantumTravel10GmSeconds(item);
                },
            },
            {
                key: 'wiki_q_engage',
                label: '卷绕时间',
                get: function (item) {
                    var q = item.wiki_fields && item.wiki_fields.quantum_drive;
                    var jump = q && q.standard_jump;
                    if (!jump || jump.spool_up_time == null || jump.spool_up_time === '') return null;
                    return formatWikiFieldDisplay('spool_up_time', jump.spool_up_time);
                },
                sortGet: function (item) {
                    var q = item.wiki_fields && item.wiki_fields.quantum_drive;
                    var jump = q && q.standard_jump;
                    var v = jump && jump.spool_up_time;
                    return v != null && Number.isFinite(Number(v)) ? Number(v) : null;
                },
            },
        ],
        jump: [
            POWER_USAGE_COLUMN,
            {
                key: 'wiki_j_align',
                label: '对齐速率',
                get: function (item) {
                    var j = item.wiki_fields && item.wiki_fields.jump_drive;
                    return j ? formatWikiScalar(j.alignment_rate) : null;
                },
            },
            {
                key: 'wiki_j_tune',
                label: '调校速率',
                get: function (item) {
                    var j = item.wiki_fields && item.wiki_fields.jump_drive;
                    return j ? formatWikiScalar(j.tuning_rate) : null;
                },
            },
        ],
        flight: [
            {
                key: 'wiki_fc_scm',
                label: '速度',
                get: function (item) {
                    return flightListStat(item, 'scm_speed', ' m/s');
                },
                sortGet: function (item) {
                    var fc = item.wiki_fields && item.wiki_fields.flight_controller;
                    return fc && fc.scm_speed != null ? Number(fc.scm_speed) : null;
                },
            },
            {
                key: 'wiki_fc_boost',
                label: '加力',
                get: function (item) {
                    return flightListStat(item, 'boost_speed_forward', ' m/s');
                },
                sortGet: function (item) {
                    var fc = item.wiki_fields && item.wiki_fields.flight_controller;
                    return fc && fc.boost_speed_forward != null ? Number(fc.boost_speed_forward) : null;
                },
            },
            {
                key: 'wiki_fc_boost_back',
                label: '后推',
                get: function (item) {
                    return flightListStat(item, 'boost_speed_backward', ' m/s');
                },
                sortGet: function (item) {
                    var fc = item.wiki_fields && item.wiki_fields.flight_controller;
                    return fc && fc.boost_speed_backward != null ? Number(fc.boost_speed_backward) : null;
                },
            },
            {
                key: 'wiki_fc_pitch',
                label: '俯仰',
                get: function (item) {
                    return flightListStat(item, 'pitch', '');
                },
                sortGet: function (item) {
                    var fc = item.wiki_fields && item.wiki_fields.flight_controller;
                    return fc && fc.pitch != null ? Number(fc.pitch) : null;
                },
            },
            {
                key: 'wiki_fc_yaw',
                label: '偏航',
                get: function (item) {
                    return flightListStat(item, 'yaw', '');
                },
                sortGet: function (item) {
                    var fc = item.wiki_fields && item.wiki_fields.flight_controller;
                    return fc && fc.yaw != null ? Number(fc.yaw) : null;
                },
            },
            {
                key: 'wiki_fc_roll',
                label: '滚转',
                get: function (item) {
                    return flightListStat(item, 'roll', '');
                },
                sortGet: function (item) {
                    var fc = item.wiki_fields && item.wiki_fields.flight_controller;
                    return fc && fc.roll != null ? Number(fc.roll) : null;
                },
            },
            POWER_USAGE_COLUMN,
        ],
        radar: [
            POWER_USAGE_COLUMN,
            {
                key: 'wiki_r_cd',
                label: '冷却',
                get: function (item) {
                    var r = item.wiki_fields && item.wiki_fields.radar;
                    return r ? formatWikiScalar(r.cooldown) : null;
                },
            },
            {
                key: 'wiki_r_ir',
                label: 'IR 灵敏度',
                get: function (item) {
                    var r = item.wiki_fields && item.wiki_fields.radar;
                    var sens = r && r.sensitivity;
                    return sens ? formatWikiScalar(sens.infrared) : null;
                },
            },
            {
                key: 'wiki_r_em',
                label: 'EM 灵敏度',
                get: function (item) {
                    var r = item.wiki_fields && item.wiki_fields.radar;
                    var sens = r && r.sensitivity;
                    return sens ? formatWikiScalar(sens.electromagnetic) : null;
                },
            },
            {
                key: 'wiki_r_dist_min',
                label: '最小分配距离',
                get: function (item) {
                    var r = item.wiki_fields && item.wiki_fields.radar;
                    var aim = r && r.aim_assist;
                    return aim
                        ? formatWikiFieldDisplay('distance_min_assignment', aim.distance_min_assignment)
                        : null;
                },
            },
            {
                key: 'wiki_r_dist_max',
                label: '最大分配距离',
                get: function (item) {
                    var r = item.wiki_fields && item.wiki_fields.radar;
                    var aim = r && r.aim_assist;
                    return aim
                        ? formatWikiFieldDisplay('distance_max_assignment', aim.distance_max_assignment)
                        : null;
                },
            },
        ],
        ship_weapon: [
            {
                key: 'wiki_w_type',
                label: '武器类型',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.vehicle_weapon;
                    return w && w.type ? formatWikiScalar(w.type) : null;
                },
            },
            {
                key: 'wiki_w_dmg',
                label: '单发伤害',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.vehicle_weapon;
                    return formatVehicleWeaponShotDamage(w);
                },
            },
            {
                key: 'wiki_w_speed',
                label: '弹速',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.vehicle_weapon;
                    var ammo = w && w.ammunition;
                    var speed = ammo && ammo.speed;
                    return speed != null && Number(speed) !== 0 ? formatWikiScalar(speed) + ' m/s' : null;
                },
                sortGet: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.vehicle_weapon;
                    var ammo = w && w.ammunition;
                    var speed = ammo && Number(ammo.speed);
                    return Number.isFinite(speed) && speed !== 0 ? speed : null;
                },
            },
            {
                key: 'wiki_w_range',
                label: '射程',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.vehicle_weapon;
                    return w && w.range != null ? formatWikiScalar(w.range) + ' m' : null;
                },
            },
            {
                key: 'wiki_w_dps',
                label: '爆发 DPS',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.vehicle_weapon;
                    var dps = vehicleWeaponDpsNumber(w);
                    return dps != null ? formatWikiScalar(dps) : null;
                },
            },
            {
                key: 'wiki_w_cap',
                label: '弹匣',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.vehicle_weapon;
                    return w && w.capacity != null ? formatWikiScalar(w.capacity) + ' 发' : null;
                },
            },
        ],
        ship_turret: [
            {
                key: 'wiki_t_sub',
                label: '炮台类型',
                get: function (item) {
                    var wf = item.wiki_fields || {};
                    return wf.sub_type_label || wf.sub_type ? formatWikiScalar(wf.sub_type_label || wf.sub_type) : null;
                },
            },
            {
                key: 'wiki_t_mounts',
                label: '炮位',
                get: function (item) {
                    var t = item.wiki_fields && item.wiki_fields.turret;
                    return t && t.mounts != null ? formatWikiScalar(t.mounts) : null;
                },
            },
            {
                key: 'wiki_t_wsize',
                label: '兼容尺寸',
                get: function (item) {
                    var wf = item.wiki_fields || {};
                    var t = wf.turret || {};
                    var min = t.min_size != null ? t.min_size : wf.min_size;
                    var max = t.max_size != null ? t.max_size : wf.max_size;
                    if (min == null && max == null) return null;
                    if (min != null && max != null && String(min) !== String(max)) {
                        return 'S' + min + '–S' + max;
                    }
                    var val = min != null ? min : max;
                    return val != null ? 'S' + val : null;
                },
            },
        ],
        ship_emp: [
            {
                key: 'wiki_emp_dmg',
                label: '畸变伤害',
                get: function (item) {
                    var e = item.wiki_fields && item.wiki_fields.emp;
                    return e && e.distortion_damage != null ? formatWikiScalar(e.distortion_damage) : null;
                },
                sortGet: function (item) {
                    var e = item.wiki_fields && item.wiki_fields.emp;
                    return e && e.distortion_damage != null ? Number(e.distortion_damage) : null;
                },
            },
            {
                key: 'wiki_emp_radius',
                label: 'EMP 半径',
                get: function (item) {
                    var e = item.wiki_fields && item.wiki_fields.emp;
                    return e && e.emp_radius != null ? formatWikiScalar(e.emp_radius) + ' m' : null;
                },
                sortGet: function (item) {
                    var e = item.wiki_fields && item.wiki_fields.emp;
                    return e && e.emp_radius != null ? Number(e.emp_radius) : null;
                },
            },
            {
                key: 'wiki_emp_min_radius',
                label: '最小半径',
                get: function (item) {
                    var e = item.wiki_fields && item.wiki_fields.emp;
                    return e && e.min_emp_radius != null ? formatWikiScalar(e.min_emp_radius) + ' m' : null;
                },
            },
            {
                key: 'wiki_emp_charge',
                label: '充能时间',
                get: function (item) {
                    var e = item.wiki_fields && item.wiki_fields.emp;
                    return e && e.charge_duration != null ? formatWikiScalar(e.charge_duration) + ' s' : null;
                },
            },
            {
                key: 'wiki_emp_unleash',
                label: '释放时间',
                get: function (item) {
                    var e = item.wiki_fields && item.wiki_fields.emp;
                    return e && e.unleash_duration != null ? formatWikiScalar(e.unleash_duration) + ' s' : null;
                },
            },
            {
                key: 'wiki_emp_cd',
                label: '冷却时间',
                get: function (item) {
                    var e = item.wiki_fields && item.wiki_fields.emp;
                    return e && e.cooldown_duration != null ? formatWikiScalar(e.cooldown_duration) + ' s' : null;
                },
            },
        ],
        ship_missile: [
            {
                key: 'wiki_m_type',
                label: '信号类型',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.missile;
                    return m && m.signal_type ? formatWikiScalar(m.signal_type) : null;
                },
            },
            {
                key: 'wiki_m_dmg',
                label: '总伤害',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.missile;
                    var typed = formatPersonalWeaponShotDamage(m);
                    if (typed) return typed;
                    return m && m.damage_total != null ? formatWikiScalar(m.damage_total) : null;
                },
            },
            {
                key: 'wiki_m_speed',
                label: '速度',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.missile;
                    return m && m.speed != null ? formatWikiScalar(m.speed) + ' m/s' : null;
                },
            },
            {
                key: 'wiki_m_locktime',
                label: '锁定时间',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.missile;
                    return m && m.lock_time != null ? formatWikiScalar(m.lock_time) + ' s' : null;
                },
            },
            {
                key: 'wiki_m_lock',
                label: '锁定距离',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.missile;
                    if (!m || m.lock_range_max == null) return null;
                    return formatWikiFieldDisplay('lock_range_max', m.lock_range_max);
                },
            },
            {
                key: 'wiki_m_blast',
                label: '爆炸半径',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.missile;
                    return m && m.explosion_radius_max != null
                        ? formatWikiScalar(m.explosion_radius_max) + ' m'
                        : null;
                },
            },
        ],
        missile_rack: [
            {
                key: 'wiki_r_count',
                label: '导弹数',
                get: function (item) {
                    var wf = item.wiki_fields || {};
                    var rack = wf.missile_rack || {};
                    var count = rack.missile_count != null ? rack.missile_count : wf.max_missiles;
                    return count != null ? formatWikiScalar(count) : null;
                },
            },
            {
                key: 'wiki_r_size',
                label: '导弹尺寸',
                get: function (item) {
                    var wf = item.wiki_fields || {};
                    var rack = wf.missile_rack || {};
                    var size = rack.missile_size != null ? rack.missile_size : wf.max_size;
                    return size != null ? 'S' + formatWikiScalar(size) : null;
                },
            },
        ],
        mining_laser: [
            {
                key: 'wiki_ml_type',
                label: '激光类型',
                get: function (item) {
                    var m = getMiningLaserBlock(item);
                    return m && m.type ? formatWikiScalar(m.type) : null;
                },
            },
            {
                key: 'wiki_ml_range',
                label: '距离',
                label_en: 'Range',
                get: function (item) {
                    var m = getMiningLaserBlock(item);
                    if (!m) return null;
                    var opt =
                        m.optimal_range != null && m.optimal_range !== ''
                            ? formatWikiScalar(m.optimal_range) + ' m'
                            : null;
                    var max =
                        m.maximum_range != null && m.maximum_range !== ''
                            ? formatWikiScalar(m.maximum_range) + ' m'
                            : null;
                    if (opt && max) return opt + ' ~ ' + max;
                    return opt || max || null;
                },
                sortGet: function (item) {
                    var m = getMiningLaserBlock(item);
                    var n = m && Number(m.optimal_range);
                    return Number.isFinite(n) ? n : null;
                },
            },
            {
                key: 'wiki_m_throughput',
                label: '开采吞吐',
                get: function (item) {
                    var m = getMiningLaserBlock(item);
                    var thr = m && m.extraction_throughput != null ? Number(m.extraction_throughput) : NaN;
                    if (!Number.isFinite(thr) || thr > 50) return null;
                    return formatWikiScalar(thr) + ' SCU/s';
                },
            },
            {
                key: 'wiki_m_slots',
                label: '模组槽',
                get: function (item) {
                    var m = getMiningLaserBlock(item);
                    return m && m.module_slots != null ? formatWikiScalar(m.module_slots) : null;
                },
            },
            {
                key: 'wiki_ml_power_transfer',
                label: '功率传输',
                get: function (item) {
                    var m = getMiningLaserBlock(item);
                    var pt = m && m.power_transfer != null ? Number(m.power_transfer) : NaN;
                    if (!Number.isFinite(pt) || pt === 0 || pt > 5) return null;
                    if (pt > 0 && pt <= 1) {
                        return formatFixedDecimal2(pt * 100) + '%';
                    }
                    return formatWikiFieldDisplay('power_transfer', pt);
                },
            },
            {
                key: 'wiki_ml_instability',
                label: '不稳定性',
                get: function (item) {
                    return miningModifierCell(item, 'laser_instability');
                },
            },
            {
                key: 'wiki_ml_window',
                label: '最佳窗口',
                get: function (item) {
                    return miningModifierCell(item, 'optimal_charge_window_size');
                },
            },
            {
                key: 'wiki_ml_resist',
                label: '抗性',
                get: function (item) {
                    return miningModifierCell(item, 'resistance');
                },
            },
            {
                key: 'wiki_ml_charge',
                label: '充能速率',
                get: function (item) {
                    return chargeRateModifierCell(getMiningLaserModifierMap(item), { preferOptimal: true });
                },
            },
            {
                key: 'wiki_ml_inert',
                label: '惰性过滤',
                get: function (item) {
                    return miningModifierCell(item, 'inert_materials');
                },
            },
        ],
        ship_module: [
            {
                key: 'wiki_sm_duration',
                label: '持续时间',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.mining_modifier;
                    if (!m || m.duration == null || m.duration === '') return null;
                    return formatWikiFieldDisplay('duration', m.duration);
                },
            },
            {
                key: 'wiki_sm_laser_power',
                label: '采矿激光功率',
                get: function (item) {
                    var hit = modulePowerRowBySource(item, MODULE_POWER_ROW_SOURCE.POWER_MODIFIER);
                    return hit ? { text: hit.text, tone: hit.tone } : null;
                },
            },
            {
                key: 'wiki_sm_extract_power',
                label: '开采激光功率',
                get: function (item) {
                    var hit = modulePowerRowBySource(item, MODULE_POWER_ROW_SOURCE.EXTRACTION_LASER_POWER_DESC);
                    return hit ? { text: hit.text, tone: hit.tone } : null;
                },
            },
            {
                key: 'wiki_sm_overcharge',
                label: '过载速率',
                get: function (item) { return moduleModifierCell(item, 'overcharge_rate'); },
            },
            {
                key: 'wiki_sm_shatter',
                label: '碎裂伤害',
                get: function (item) { return moduleModifierCell(item, 'shatter_damage'); },
            },
            {
                key: 'wiki_sm_instability',
                label: '不稳定性',
                get: function (item) { return moduleModifierCell(item, 'laser_instability'); },
            },
            {
                key: 'wiki_sm_window',
                label: '最佳窗口',
                get: function (item) { return moduleModifierCell(item, 'optimal_charge_window_size'); },
            },
            {
                key: 'wiki_sm_resist',
                label: '抗性',
                get: function (item) { return moduleModifierCell(item, 'resistance'); },
            },
            {
                key: 'wiki_sm_charge',
                label: '充能速率',
                get: function (item) { return chargeRateModifierCell(getModuleModifierMap(item)); },
            },
            {
                key: 'wiki_sm_inert',
                label: '惰性过滤',
                get: function (item) { return moduleModifierCell(item, 'inert_materials'); },
            },
        ],
        salvage_scraper: [
            {
                key: 'wiki_ss_type',
                label: '模组类型',
                get: function (item) {
                    return getSalvageItemTypeLabel(item);
                },
            },
            {
                key: 'wiki_ss_eff',
                label: '提取效率',
                get: function (item) {
                    var s = getSalvageScraperBlock(item);
                    if (!s || s.extraction_efficiency == null) return null;
                    return formatFixedDecimal2(Number(s.extraction_efficiency) * 100) + '%';
                },
            },
            {
                key: 'wiki_ss_radius',
                label: '半径倍率',
                get: function (item) {
                    var s = getSalvageScraperBlock(item);
                    return s && s.radius_multiplier != null ? formatMultiplierCell(s.radius_multiplier) : null;
                },
                sortGet: function (item) {
                    var s = getSalvageScraperBlock(item);
                    return s && s.radius_multiplier != null ? Number(s.radius_multiplier) : null;
                },
            },
            {
                key: 'wiki_ss_speed',
                label: '提取速度',
                get: function (item) {
                    var s = getSalvageScraperBlock(item);
                    return s && s.salvage_speed_multiplier != null
                        ? formatMultiplierCell(s.salvage_speed_multiplier)
                        : null;
                },
                sortGet: function (item) {
                    var s = getSalvageScraperBlock(item);
                    return s && s.salvage_speed_multiplier != null ? Number(s.salvage_speed_multiplier) : null;
                },
            },
        ],
        fuel_nozzle: [
            {
                key: 'wiki_fn_h2',
                label: '氢燃料流速',
                get: function (item) {
                    var r = getFuelNozzleRates(item);
                    return r.hydrogen != null ? formatWikiScalar(r.hydrogen) + ' SCU/s' : null;
                },
            },
            {
                key: 'wiki_fn_qf',
                label: '量子燃料流速',
                get: function (item) {
                    var r = getFuelNozzleRates(item);
                    return r.quantum != null ? formatWikiScalar(r.quantum) + ' SCU/s' : null;
                },
            },
        ],
        weapon_pistol: [
            {
                key: 'wiki_pw_class',
                label: '伤害类型',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.personal_weapon;
                    return w && w.class ? formatWikiScalar(w.class) : null;
                },
            },
            {
                key: 'wiki_pw_dmg',
                label: '单发伤害',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.personal_weapon;
                    return formatPersonalWeaponShotDamage(w);
                },
            },
            {
                key: 'wiki_pw_rpm',
                label: '射速',
                get: function (item) {
                    var rpm = formatPersonalWeaponRpm(item.wiki_fields && item.wiki_fields.personal_weapon);
                    return rpm != null ? rpm + ' RPM' : null;
                },
            },
            {
                key: 'wiki_pw_range',
                label: '射程',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.personal_weapon;
                    var range = w && (w.effective_range != null ? w.effective_range : w.range);
                    return range != null ? formatWikiScalar(range) + ' m' : null;
                },
            },
            {
                key: 'wiki_pw_sound',
                label: '声响系数',
                get: function () {
                    return formatWikiScalar(getPersonalWeaponSoundCoefficient());
                },
            },
            {
                key: 'wiki_pw_recoil',
                label: '后坐力系数',
                get: function () {
                    return formatWikiScalar(getPersonalWeaponRecoilCoefficient());
                },
            },
            {
                key: 'wiki_pw_cap',
                label: '弹匣容量',
                get: function (item) {
                    var w = item.wiki_fields && item.wiki_fields.personal_weapon;
                    var cap = getPersonalWeaponMagazineCapacity(w, item);
                    return cap != null ? formatWikiScalar(cap) : null;
                },
            },
            {
                key: 'wiki_pw_slots',
                label: '配件槽',
                get: function (item) {
                    var count = getWeaponAttachmentSlotCount(item);
                    return count != null && count > 0 ? formatWikiScalar(count) : null;
                },
            },
        ],
        weapon_throwable: [
            {
                key: 'wiki_wt_dmg_type',
                label: '伤害类型',
                get: function (item) {
                    return formatGrenadeDamageType(item);
                },
            },
            {
                key: 'wiki_wt_damage',
                label: '伤害',
                get: function (item) {
                    return formatGrenadeDamage(item);
                },
            },
            {
                key: 'wiki_wt_aoe',
                label: '作用范围',
                get: function (item) {
                    return formatGrenadeAreaOfEffect(item);
                },
            },
        ],
        weapon_melee: [
            {
                key: 'wiki_mw_subtype',
                label: '武器子类',
                get: function (item) {
                    var wf = item.wiki_fields || {};
                    var label = wf.sub_type_label || wf.sub_type;
                    return label ? formatWikiScalar(label) : null;
                },
            },
            {
                key: 'wiki_mw_slash',
                label: '挥砍伤害',
                get: function (item) {
                    return formatMeleeCategoryDamage(item, 'BladeSlash');
                },
            },
            {
                key: 'wiki_mw_stab',
                label: '刺击伤害',
                get: function (item) {
                    return formatMeleeCategoryDamage(item, 'BladeStab');
                },
            },
        ],
        armor_backpack: [
            {
                key: 'wiki_bp_cargo',
                label: '储物容量',
                get: function (item) {
                    var dim = item.wiki_fields && item.wiki_fields.dimension;
                    var c = dim && dim.cargo_dimension;
                    if (!c || c.width == null || c.height == null || c.length == null) return null;
                    var scu = Number(c.width) * Number(c.height) * Number(c.length);
                    if (!Number.isFinite(scu) || scu <= 0) return null;
                    return formatFixedDecimal2(scu) + ' SCU';
                },
            },
            {
                key: 'wiki_bp_cargo_dim',
                label: '货物空间',
                get: function (item) {
                    var dim = item.wiki_fields && item.wiki_fields.dimension;
                    var c = dim && dim.cargo_dimension;
                    if (!c || c.width == null || c.height == null || c.length == null) return null;
                    return (
                        formatWikiScalar(c.width) +
                        ' × ' +
                        formatWikiScalar(c.height) +
                        ' × ' +
                        formatWikiScalar(c.length) +
                        ' m'
                    );
                },
            },
        ],
        armor_helmet: [
            {
                key: 'wiki_pa_subtype',
                label: '护甲等级',
                get: function (item) {
                    return formatArmorClassLabel(item);
                },
            },
            {
                key: 'wiki_pa_slot',
                label: '部位',
                get: function (item) {
                    return formatArmorSlotLabel(item);
                },
            },
            {
                key: 'wiki_pa_dr',
                label: '物理减伤',
                get: function (item) {
                    var wf = item.wiki_fields || {};
                    var a = wf.suit_armor || {};
                    var map = a.damage_resistance_map || {};
                    if (map.physical_change != null) {
                        var pct = Math.abs(Number(map.physical_change));
                        if (pct === 0) return null;
                        return formatFixedDecimal2(pct * 100) + '%';
                    }
                    if (map.physical != null && map.physical < 1) {
                        return formatFixedDecimal2((1 - Number(map.physical)) * 100) + '%';
                    }
                    return null;
                },
            },
            {
                key: 'wiki_pa_gforce',
                label: '抗 G 值',
                get: function (item) {
                    return formatGforceSignedDisplay(getArmorGforceResistance(item));
                },
            },
            {
                key: 'wiki_pa_temp',
                label: '适用温度',
                get: function (item) {
                    var wf = item.wiki_fields || {};
                    var a = wf.suit_armor || {};
                    var tr = wf.temperature_resistance || {};
                    var min = a.temp_resistance_min != null ? a.temp_resistance_min : tr.min != null ? tr.min : tr.minimum;
                    var max = a.temp_resistance_max != null ? a.temp_resistance_max : tr.max != null ? tr.max : tr.maximum;
                    if (min == null && max == null) return null;
                    if (min != null && max != null) return formatWikiScalar(min) + ' / ' + formatWikiScalar(max) + ' °C';
                    return formatWikiScalar(min != null ? min : max) + ' °C';
                },
            },
            {
                key: 'wiki_pa_rad',
                label: '辐射容量',
                get: function (item) {
                    var wf = item.wiki_fields || {};
                    var rr = (wf.suit_armor && wf.suit_armor.radiation_resistance) || wf.radiation_resistance || {};
                    return rr.maximum_radiation_capacity != null
                        ? formatWikiScalar(rr.maximum_radiation_capacity) + ' REM'
                        : null;
                },
            },
            {
                key: 'wiki_pa_rad_rate',
                label: '辐射清除',
                get: function (item) {
                    var wf = item.wiki_fields || {};
                    var rr = (wf.suit_armor && wf.suit_armor.radiation_resistance) || wf.radiation_resistance || {};
                    return rr.radiation_dissipation_rate != null
                        ? formatWikiScalar(rr.radiation_dissipation_rate) + ' REM/s'
                        : null;
                },
            },
        ],
        magazine: [
            {
                key: 'wiki_mag_cap',
                label: '容量',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.magazine;
                    if (!m) return null;
                    var cap = getMagazineCapacityValue(m);
                    return cap != null ? formatWikiScalar(cap) : null;
                },
            },
            {
                key: 'wiki_mag_ammo_dmg',
                label: '弹药伤害',
                get: function (item) {
                    var ammo = item.wiki_fields && item.wiki_fields.ammunition;
                    if (!ammo) return null;
                    var dmg = ammo.impact_damage_map && ammo.impact_damage_map.physical;
                    if (dmg == null && Array.isArray(ammo.impact_damage) && ammo.impact_damage[0]) {
                        dmg = ammo.impact_damage[0].damage;
                    }
                    return dmg != null ? formatWikiScalar(dmg) : null;
                },
            },
            {
                key: 'wiki_mag_speed',
                label: '弹速',
                get: function (item) {
                    var ammo = item.wiki_fields && item.wiki_fields.ammunition;
                    return ammo && ammo.speed != null ? formatWikiScalar(ammo.speed) + ' m/s' : null;
                },
            },
            {
                key: 'wiki_mag_range',
                label: '射程',
                get: function (item) {
                    var ammo = item.wiki_fields && item.wiki_fields.ammunition;
                    return ammo && ammo.range != null ? formatWikiScalar(ammo.range) + ' m' : null;
                },
            },
        ],
        attachment_ironsight: [
            {
                key: 'wiki_att_zoom',
                label: '放大倍率',
                get: function (item) {
                    var s = item.wiki_fields && item.wiki_fields.iron_sight;
                    return s && s.zoom_scale != null ? formatWikiScalar(s.zoom_scale) + '×' : null;
                },
            },
            {
                key: 'wiki_att_sight_range',
                label: '最大射程',
                get: function (item) {
                    var s = item.wiki_fields && item.wiki_fields.iron_sight;
                    return s && s.max_range != null ? formatWikiScalar(s.max_range) + ' m' : null;
                },
            },
        ],
        attachment_barrel: [
            {
                key: 'wiki_att_damage',
                label: '伤害',
                get: function (item) {
                    return barrelPercentCell(getBarrelDamageMultiplier(item), 'higher');
                },
            },
            {
                key: 'wiki_att_fire_rate',
                label: '射速',
                get: function (item) {
                    return barrelPercentCell(getBarrelFireRateMultiplier(item), 'higher');
                },
            },
            {
                key: 'wiki_att_recoil',
                label: '后坐力',
                get: function (item) {
                    return barrelPercentCell(getBarrelRecoilMultiplier(item), 'lower');
                },
            },
            {
                key: 'wiki_att_recoil_decay',
                label: '后坐力恢复',
                get: function (item) {
                    return barrelPercentCell(getBarrelRecoilDecayMultiplier(item), 'higher');
                },
            },
            {
                key: 'wiki_att_spread',
                label: '散布',
                get: function (item) {
                    return barrelPercentCell(getBarrelSpreadMultiplier(item), 'lower');
                },
            },
            {
                key: 'wiki_att_sound',
                label: '声响',
                get: function (item) {
                    return barrelPercentCell(getBarrelSoundMultiplier(item), 'lower');
                },
            },
            {
                key: 'wiki_att_muzzle',
                label: '枪口焰',
                get: function (item) {
                    var base = getWeaponModifierBase(item);
                    if (!base || base.muzzle_flash_multiplier == null || base.muzzle_flash_multiplier === 1) return null;
                    return barrelPercentCell(base.muzzle_flash_multiplier, 'lower');
                },
            },
            {
                key: 'wiki_att_proj_speed',
                label: '弹速',
                get: function (item) {
                    return barrelPercentCell(getBarrelProjectileSpeedMultiplier(item), 'higher');
                },
            },
            {
                key: 'wiki_att_heat',
                label: '热量',
                get: function (item) {
                    return barrelPercentCell(getBarrelHeatMultiplier(item), 'lower');
                },
                sortGet: function (item) {
                    return getBarrelHeatMultiplier(item);
                },
            },
            {
                key: 'wiki_att_ammo_cost',
                label: '弹药消耗',
                get: function (item) {
                    return barrelPercentCell(getBarrelAmmoCostMultiplier(item), 'lower');
                },
            },
            {
                key: 'wiki_att_charge_time',
                label: '充能时间',
                get: function (item) {
                    return barrelPercentCell(getBarrelChargeTimeMultiplier(item), 'lower');
                },
            },
        ],
        attachment_bottom: [
            {
                key: 'wiki_att_laser_range',
                label: '激光射程',
                get: function (item) {
                    var l = item.wiki_fields && item.wiki_fields.laser_pointer;
                    return l && l.range != null ? formatWikiScalar(l.range) + ' m' : null;
                },
            },
        ],
        attachment_utility: [
            {
                key: 'wiki_att_damage_mult',
                label: '伤害系数',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.weapon_modifier;
                    var v = m && (m.base ? m.base.damage_multiplier : m.damage_multiplier);
                    return v != null ? formatWikiScalar(v) : null;
                },
            },
            {
                key: 'wiki_att_fire_rate',
                label: '射速系数',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.weapon_modifier;
                    var v = m && (m.base ? m.base.fire_rate_multiplier : m.fire_rate_multiplier);
                    return v != null ? formatWikiScalar(v) : null;
                },
            },
            {
                key: 'wiki_att_proj_speed',
                label: '弹速系数',
                get: function (item) {
                    var m = item.wiki_fields && item.wiki_fields.weapon_modifier;
                    var v = m && (m.base ? m.base.projectile_speed_multiplier : m.projectile_speed_multiplier);
                    return v != null ? formatWikiScalar(v) : null;
                },
            },
        ],
        attachment_missile: [],
    };
    WIKI_TABLE_COLUMNS.mining_gadget = [
        {
            key: 'wiki_sm_instability',
            label: '不稳定性',
            get: function (item) {
                return moduleModifierCell(item, 'laser_instability');
            },
        },
        {
            key: 'wiki_sm_window',
            label: '最佳窗口',
            get: function (item) {
                return moduleModifierCell(item, 'optimal_charge_window_size');
            },
        },
        {
            key: 'wiki_sm_resist',
            label: '抗性',
            get: function (item) {
                return moduleModifierCell(item, 'resistance');
            },
        },
        {
            key: 'wiki_sm_charge',
            label: '充能速率',
            get: function (item) {
                return chargeRateModifierCell(getModuleModifierMap(item));
            },
        },
        {
            key: 'wiki_sm_cluster',
            label: '富集系数',
            get: function (item) {
                return moduleModifierCell(item, 'cluster_factor');
            },
        },
        {
            key: 'wiki_sm_overcharge',
            label: '过载速率',
            get: function (item) {
                return moduleModifierCell(item, 'overcharge_rate');
            },
        },
        {
            key: 'wiki_sm_shatter',
            label: '碎裂伤害',
            get: function (item) {
                return moduleModifierCell(item, 'shatter_damage');
            },
        },
        {
            key: 'wiki_sm_inert',
            label: '惰性过滤',
            get: function (item) {
                return moduleModifierCell(item, 'inert_materials');
            },
        },
    ];

    function getWikiTableColumns(typeKey) {
        var resolved = resolveEquipmentTypeKey(typeKey);
        return WIKI_TABLE_COLUMNS[resolved] || [];
    }

    function rowsFromMiningModifierMap(map, fieldOrder) {
        var rows = [];
        if (!map) return rows;
        (fieldOrder || MINING_LASER_MODIFIER_ORDER).forEach(function (key) {
            if (map[key] == null || map[key] === '') return;
            if (key === 'all_charge_rates' && map.optimal_charge_rate != null && map.optimal_charge_rate !== '' && Number(map.optimal_charge_rate) !== 0) return;
            var tag = formatMiningModifierPercent(key, map[key]);
            if (!tag || tag.tone === 'neutral') return;
            rows.push({ label: tag.label, value: tag.text, tone: tag.tone });
        });
        return rows;
    }

    function groupWikiFieldsForDetail(item) {
        var wf = item && item.wiki_fields;
        if (!wf) return [];
        var blockKey = resolveWikiBlockKey(item.type);
        var block = blockKey && wf[blockKey];
        var sectionKey = resolveDetailSectionKey(item.type);
        var sectionDefs = TYPE_DETAIL_SECTIONS[sectionKey];
        var hasCustomSections =
            sectionDefs &&
            sectionDefs.some(function (def) {
                return !!def.custom;
            });
        if (!sectionDefs || (!block && !hasCustomSections)) {
            var flat = flattenWikiFields(wf);
            if (!flat.length) return [];
            return [
                {
                    title: detailSectionDisplayTitle('技术参数'),
                    rows: flat.map(function (r) {
                        var label = r.label;
                        var parts = label.split(' · ');
                        return { label: parts[parts.length - 1], value: r.value };
                    }),
                },
            ];
        }
        var sections = [];
        sectionDefs.forEach(function (def) {
            var rows = [];
            if (def.nested === 'modifier_map') {
                rows = rowsFromMiningModifierMap(block[def.nested], def.fields);
                if (sectionKey === 'ship_module' || sectionKey === 'mining_gadget') {
                    rows = moduleDescribedPowerRows(item).concat(rows);
                }
            } else if (def.nested === 'damages') {
                rows = rowsFromPersonalWeaponDamages(block[def.nested], block.damage_per_shot);
            } else if (def.nested === 'modes') {
                rows = rowsFromPersonalWeaponModes(block[def.nested], block);
            } else if (def.custom === 'magazine_damage') {
                rows = rowsFromMagazineDamage(item);
            } else if (def.custom === 'ironsight') {
                rows = rowsFromIronsightAttachment(item);
            } else if (def.custom === 'barrel') {
                rows = rowsFromBarrelAttachment(item);
            } else if (def.custom === 'bottom') {
                rows = rowsFromBottomAttachment(item);
            } else if (def.custom === 'utility') {
                rows = rowsFromUtilityAttachment(item);
            } else if (def.custom === 'missile_attachment') {
                rows = rowsFromMissileAttachment(item);
            } else if (def.custom === 'salvage_scraper') {
                rows = rowsFromSalvageScraper(item);
            } else if (def.custom === 'fuel_nozzle') {
                rows = rowsFromFuelNozzle(item);
            } else if (def.custom === 'fuel_nozzle_durability' || def.custom === 'component_durability') {
                rows = rowsFromComponentDurability(item);
            } else if (def.custom === 'armor_backpack') {
                rows = rowsFromArmorBackpackStorage(item);
            } else if (def.custom === 'armor_backpack_resist') {
                rows = rowsFromArmorBackpackResist(item);
            } else if (def.custom === 'missile_rack') {
                rows = rowsFromMissileRack(item);
            } else if (def.custom === 'weapon_misc') {
                rows = rowsFromWeaponMisc(item);
            } else if (def.custom === 'melee_attacks') {
                rows = rowsFromMeleeAttackModes(block);
            } else if (def.custom === 'grenade_params') {
                rows = rowsFromGrenadeParams(item);
            } else if (def.custom === 'power_usage') {
                rows = rowsFromPowerUsage(item);
            } else if (def.custom === 'flight_speed') {
                rows = rowsFromFlightCompared(item, [
                    'scm_speed',
                    'boost_speed_forward',
                    'boost_speed_backward',
                    'max_speed',
                ], ' m/s');
            } else if (def.custom === 'flight_turn') {
                rows = rowsFromFlightCompared(item, [
                    'pitch',
                    'yaw',
                    'roll',
                    'pitch_boosted',
                    'yaw_boosted',
                    'roll_boosted',
                ], '');
            } else if (def.custom === 'flight_modifiers') {
                rows = rowsFromFlightModifiers(item);
            } else if (def.custom === 'flight_boost') {
                rows = rowsFromFlightBoost(item);
            } else if (def.nested) {
                var nestedObj = block[def.nested];
                if (!nestedObj && item.type === 'magazine' && def.nested === 'ammunition') {
                    nestedObj = wf.ammunition;
                }
                rows = rowsFromWikiObject(nestedObj, def.fields, sectionKey, def.nested);
            } else if (def.fields) {
                rows = rowsFromWikiObject(block, def.fields, sectionKey);
            }
            if (def.title === '武器性能' && item.type === 'ship_weapon' && block && block.ammunition) {
                var ammoSpeed = block.ammunition.speed;
                if (ammoSpeed != null && ammoSpeed !== '' && Number(ammoSpeed) !== 0) {
                    var speedRow = {
                        label: isCatalogUiEnglish() ? 'projectile speed' : '弹速',
                        value: formatWikiScalar(ammoSpeed) + ' m/s',
                    };
                    var rangeAt = -1;
                    var rangeLabel = wikiFieldLabel('range', 'ship_weapon');
                    for (var ri = 0; ri < rows.length; ri++) {
                        if (rows[ri].label === rangeLabel || rows[ri].label === '射程') rangeAt = ri;
                    }
                    if (rangeAt >= 0) rows.splice(rangeAt + 1, 0, speedRow);
                    else rows.push(speedRow);
                }
            }
            rows = dedupeWikiDetailRows(rows);
            if (rows.length) sections.push({ title: detailSectionDisplayTitle(def.title), rows: rows });
        });
        sections = pruneDetailSectionsForItem(item, sections);
        if (item.type === 'weapon_melee' && (wf.sub_type || wf.sub_type_label)) {
            var meleeSubRow = {
                label: isCatalogUiEnglish() ? 'sub type' : '武器子类',
                value: formatWikiScalar(wf.sub_type_label || wf.sub_type),
            };
            if (sections.length) {
                sections[0].rows = dedupeWikiDetailRows([meleeSubRow].concat(sections[0].rows || []));
            } else {
                sections.push({ title: detailSectionDisplayTitle('近战参数'), rows: [meleeSubRow] });
            }
        }
        if (item.type && item.type.indexOf('weapon_') === 0) {
            var slotCount = getWeaponAttachmentSlotCount(item);
            if (slotCount != null && slotCount > 0) {
                var slotRow = {
                    label: isCatalogUiEnglish() ? 'attachment slots' : '配件槽',
                    value: formatWikiScalar(slotCount),
                };
                var weaponParamSection = null;
                var weaponParamsTitle = detailSectionDisplayTitle('武器参数');
                for (var si = 0; si < sections.length; si++) {
                    if (sections[si].title === weaponParamsTitle || sections[si].title === '武器参数') {
                        weaponParamSection = sections[si];
                        break;
                    }
                }
                if (weaponParamSection) {
                    weaponParamSection.rows = dedupeWikiDetailRows((weaponParamSection.rows || []).concat([slotRow]));
                } else if (sections.length) {
                    sections[0].rows = dedupeWikiDetailRows((sections[0].rows || []).concat([slotRow]));
                } else {
                    sections.push({ title: detailSectionDisplayTitle('武器参数'), rows: [slotRow] });
                }
            }
        }
        if (!sections.length && block) {
            var fallbackRows = rowsFromWikiObject(block, ['type', 'class', 'fire_mode'], sectionKey);
            fallbackRows = dedupeWikiDetailRows(fallbackRows);
            if (fallbackRows.length) {
                sections.push({ title: detailSectionDisplayTitle('武器参数'), rows: fallbackRows });
            }
        }
        return pruneUnlocalizedFlightRows(item, sections);
    }

    function buildAttachmentModifierTags(item) {
        if (!item) return [];
        var type = item.type || '';
        if (type === 'attachment_barrel' || type === 'attachment_utility') {
            return buildBarrelModifierTags(item);
        }
        if (type === 'attachment_ironsight') {
            var sightTags = [];
            var wf = item.wiki_fields || {};
            var aim = wf.weapon_modifier && wf.weapon_modifier.aim;
            var isBlock = wf.iron_sight;
            var zoom = (aim && aim.second_zoom_scale) || (isBlock && isBlock.second_zoom_scale);
            if (zoom != null && Number(zoom) !== 1) {
                sightTags.push({ label: '变焦', text: formatWikiScalar(zoom) + '×', tone: 'good', raw: zoom });
            }
            if (aim && aim.fstop_multiplier != null && aim.fstop_multiplier !== 1) {
                sightTags.push({
                    label: '景深倍率',
                    text: formatWikiScalar(aim.fstop_multiplier),
                    tone: 'neutral',
                    raw: aim.fstop_multiplier,
                });
            }
            return sightTags;
        }
        if (type === 'attachment_bottom') {
            var bottomTags = [];
            var lp = item.wiki_fields && item.wiki_fields.laser_pointer;
            if (lp && lp.range != null) {
                bottomTags.push({
                    label: '激光射程',
                    text: formatWikiScalar(lp.range) + ' m',
                    tone: 'good',
                    raw: lp.range,
                });
            }
            var bwm = item.wiki_fields && item.wiki_fields.weapon_modifier;
            if (bwm) {
                var dmgTag = formatBarrelDamageTag({ wiki_fields: { weapon_modifier: bwm } });
                if (dmgTag) bottomTags.push(dmgTag);
            }
            return bottomTags;
        }
        return [];
    }

    function auditDetailSectionsForCatalogEnglish(sections) {
        if (!isCatalogUiEnglish()) return [];
        var issues = [];
        (sections || []).forEach(function (sec, si) {
            var title = sec && sec.title;
            if (title && /[\u4e00-\u9fff]/.test(String(title))) {
                issues.push({ kind: 'section_title', index: si, value: title });
            }
            (sec && sec.rows ? sec.rows : []).forEach(function (row, ri) {
                if (row && row.label && /[\u4e00-\u9fff]/.test(String(row.label))) {
                    issues.push({
                        kind: 'row_label',
                        section: title,
                        index: ri,
                        value: row.label,
                    });
                }
            });
        });
        return issues;
    }

    global.ShipComponentWiki = {
        formatFixedDecimal2: formatFixedDecimal2,
        formatWikiScalar: formatWikiScalar,
        formatGforceSignedDisplay: formatGforceSignedDisplay,
        formatWikiFieldDisplay: formatWikiFieldDisplay,
        formatMiningModifierPercent: formatMiningModifierPercent,
        buildMiningModifierTags: buildMiningModifierTags,
        moduleDescribedPowerRows: moduleDescribedPowerRows,
        buildBarrelModifierTags: buildBarrelModifierTags,
        buildAttachmentModifierTags: buildAttachmentModifierTags,
        buildMeleeStatTags: buildMeleeStatTags,
        formatGrenadeDamageType: formatGrenadeDamageType,
        formatGrenadeDamage: formatGrenadeDamage,
        formatGrenadeAreaOfEffect: formatGrenadeAreaOfEffect,
        formatGrenadeSubtype: formatGrenadeSubtype,
        getMeleeCategoryDamage: getMeleeCategoryDamage,
        formatMeleeCategoryDamage: formatMeleeCategoryDamage,
        renderMiningModifierTagsMarkup: renderMiningModifierTagsMarkup,
        formatArmorClassLabel: formatArmorClassLabel,
        formatArmorSlotLabel: formatArmorSlotLabel,
        formatArmorSubcategory: formatArmorSubcategory,
        getComponentDurabilityColumn: getComponentDurabilityColumn,
        formatComponentDurabilityDisplay: formatComponentDurabilityDisplay,
        getItemDurabilityHealth: getItemDurabilityHealth,
        wikiFieldLabel: wikiFieldLabel,
        flattenWikiFields: flattenWikiFields,
        groupWikiFieldsForDetail: groupWikiFieldsForDetail,
        getWikiTableColumns: getWikiTableColumns,
        getWikiColumnDisplayLabel: getWikiColumnDisplayLabel,
        isCatalogUiEnglish: isCatalogUiEnglish,
        detailSectionDisplayTitle: detailSectionDisplayTitle,
        auditDetailSectionsForCatalogEnglish: auditDetailSectionsForCatalogEnglish,
        getResourcePowerSegments: getResourcePowerSegments,
        formatResourcePowerUsageDisplay: formatResourcePowerUsageDisplay,
        modulePowerRowBySource: modulePowerRowBySource,
        MODULE_POWER_ROW_SOURCE: MODULE_POWER_ROW_SOURCE,
        getMiningLaserBlock: getMiningLaserBlock,
        formatPersonalWeaponShotDamage: formatPersonalWeaponShotDamage,
        formatVehicleWeaponShotDamage: formatVehicleWeaponShotDamage,
        vehicleWeaponDpsNumber: vehicleWeaponDpsNumber,
        getMagazineCapacityValue: getMagazineCapacityValue,
        getPersonalWeaponMagazineCapacity: getPersonalWeaponMagazineCapacity,
        listPersonalWeaponShotDamageChips: listPersonalWeaponShotDamageChips,
        detailPersonalWeaponShotDamageChips: detailPersonalWeaponShotDamageChips,
        personalWeaponShotDamageNumber: personalWeaponShotDamageNumber,
        formatPersonalWeaponRpm: formatPersonalWeaponRpm,
        personalWeaponRpmNumber: personalWeaponRpmNumber,
        getWeaponAttachmentSlotCount: getWeaponAttachmentSlotCount,
        getBarrelRecoilMultiplier: getBarrelRecoilMultiplier,
        getBarrelSpreadMultiplier: getBarrelSpreadMultiplier,
        getBarrelDamageMultiplier: getBarrelDamageMultiplier,
        getBarrelFireRateMultiplier: getBarrelFireRateMultiplier,
        getBarrelSoundMultiplier: getBarrelSoundMultiplier,
        WIKI_TABLE_COLUMNS: WIKI_TABLE_COLUMNS,
        ensureFlightBladeLocIndex: ensureFlightBladeLocIndex,
        lookupFlightBladeZh: lookupFlightBladeZh,
        applyFlightBladeLocName: applyFlightBladeLocName,
        ingestFlightBladePeers: ingestFlightBladePeers,
        ensureFlightBladePeerIndex: ensureFlightBladePeerIndex,
        formatFlightStatWithDelta: formatFlightStatWithDelta,
    };
})(typeof window !== 'undefined' ? window : global);
