export type AsilLevel = 'QM' | 'A' | 'B' | 'C' | 'D';

export interface AsilRequirement {
  asil: AsilLevel;
  spfmTarget: string;
  lfmTarget: string;
  pmhfTarget: string;
  description: string;
}

export interface SafetyMechanism {
  id: string;
  name: string;
  nameEn: string;
  diagnosticCoverage: 'Low' | 'Medium' | 'High';
  dcValue: string;
  description: string;
  implementation: string;
  chipExamples?: string[];
  standardRef: string;
}

export interface DesignDimension {
  id: string;
  name: string;
  description: string;
  color: string;
  mechanisms: SafetyMechanism[];
}

export interface Pitfall {
  id: string;
  dimensionId: string;
  title: string;
  scenario: string;
  wrongApproach: string;
  correctApproach: string;
  lesson: string;
}

// ============ 芯片档案 ============

export interface ChipProfile {
  id: string;
  vendor: string;
  name: string;
  fullName: string;
  category: 'MCU' | 'SBC' | 'PMIC' | 'Predriver' | 'Gate Driver';
  asilSupport: string;
  description: string;
  keyFeatures: string[];
  safetyMechanisms: {
    name: string;
    description: string;
    dc: 'Low' | 'Medium' | 'High';
  }[];
  voltageRails?: string[];
  typicalApplications: string[];
  designNotes: string;
}

export const chipProfiles: ChipProfile[] = [
  {
    id: 'fs26',
    vendor: 'NXP',
    name: 'FS26',
    fullName: 'FS26 Safety System Basis Chip',
    category: 'SBC',
    asilSupport: 'ASIL-B ~ ASIL-D',
    description: '面向 S32K3 等中低端安全 MCU 的系统基础芯片，集成多路电源、看门狗、电压监控和安全状态控制，支持 OTP 一次性配置。',
    keyFeatures: [
      'HVBUCK 预稳压器（3.7V~6.35V @ 1.5A）',
      'VCORE BUCK（0.8V~3.35V @ 0.8A/1.65A）',
      'LDO1/LDO2（3.3V/5V @ 0.4A）',
      'TRK1/TRK2 跟踪稳压器（150mA）',
      '高精度 VREF（3.3V/5V ±0.75% @ 30mA）',
      '窗口看门狗（简单/问答式）',
      '模拟多路复用器（AMUX）监控各路电压',
      '安全输出 RSTB / FS0B / FS1B',
      '独立安全监控单元（iSMU）',
      'SPI 接口带 CRC',
    ],
    safetyMechanisms: [
      {
        name: '多路电压 UV/OV 监控',
        description: '通过 AMUX 轮询监控 VCORE、LDO1、LDO2、VBAT、VMONEXT（外部电压）。每路可独立配置阈值和故障反应。',
        dc: 'High',
      },
      {
        name: 'ABIST / LBIST',
        description: '启动时自动运行模拟/逻辑自检。ABIST 还可按需触发（on demand），检测模拟比较器、参考电压、监控路径故障。',
        dc: 'High',
      },
      {
        name: '问答式窗口看门狗',
        description: '支持简单看门狗和 Challenger 问答模式。MCU 必须在时间窗口内回复正确的应答序列，否则触发安全输出。',
        dc: 'High',
      },
      {
        name: 'FCCU 错误监控',
        description: ' dedicated 接口连接 MCU 的 FCCU（Fault Collection and Control Unit），收集 MCU 内部故障并触发安全状态。',
        dc: 'High',
      },
      {
        name: '安全输出潜伏故障检测',
        description: 'RSTB、FS0B、FS1B 支持潜伏故障自检，可定期验证安全输出路径本身是否正常。',
        dc: 'Medium',
      },
      {
        name: 'SPI CRC 与写保护',
        description: '32-bit SPI 带 CRC 校验，关键安全配置受写保护，防止误写。',
        dc: 'Medium',
      },
    ],
    voltageRails: [
      'VBAT 输入（5V~18V，支持冷启动）',
      'VCORE：0.8V~3.35V（MCU 核心）',
      'LDO1/LDO2：3.3V/5V（外设/通信）',
      'TRK1/TRK2：跟踪 VREF（传感器供电）',
      'VREF：3.3V/5V（ADC 参考，±0.75%）',
      'VMONEXT：外部电压监控输入',
    ],
    typicalApplications: ['BMS', 'OBC/DCDC', 'Inverter', '网关', '底盘控制（EPS/悬架）'],
    designNotes: 'FS26 与 S32K3 搭配是最典型的 NXP 安全方案。VCORE 通过外部负载开关供电给 MCU，PGOOD 信号控制上电时序。OTP 配置后不可更改，开发阶段务必使用 Emulation Mode 验证所有阈值和故障反应。',
  },
  {
    id: 'tle35584',
    vendor: 'Infineon',
    name: 'TLF35584',
    fullName: 'TLF35584 OPTIREG PMIC',
    category: 'PMIC',
    asilSupport: 'ASIL-D（SEooC）',
    description: '专为 AURIX TC2x/TC3x 设计的功能安全 PMIC，双 Bandgap 架构实现供电与监控独立参考，支持功能看门狗和窗口看门狗双重防护。',
    keyFeatures: [
      'Boost/Buck 预稳压器（1.3A，300kHz~2.5MHz）',
      'µC-Supply：3.3V/5V @ 600mA',
      'Ref-LDO：5V @ 150mA（±1%，独立于 µC 负载）',
      'Com-LDO：5V @ 200mA（通信收发器）',
      'Tracker1/2：5V @ 150mA（传感器供电，跟踪 Ref-LDO）',
      'StandBy-LDO：3.3V/5V @ 10mA',
      '功能看门狗 + 窗口看门狗',
      'MCU ERR 监控（SMUFSP 接口）',
      '安全状态控制器（SS1/SS2 双路径）',
      'BIST 自检',
    ],
    safetyMechanisms: [
      {
        name: '双 Bandgap UV/OV 监控',
        description: '供电 Bandgap 与电压监控 Bandgap 物理分离，避免共因失效。所有输出轨（µC、Com、Ref、Tracker）独立 UV/OV 检测。',
        dc: 'High',
      },
      {
        name: '功能看门狗 + 窗口看门狗',
        description: '功能看门狗检测喂狗超时；窗口看门狗进一步限制喂狗必须在时间窗口内，防止过快或过慢。双重机制提高覆盖率。',
        dc: 'High',
      },
      {
        name: 'ERR 监控（MCU 故障收集）',
        description: '通过 SMUFSP 引脚监控 AURIX 内部 SMU（Safety Management Unit）的故障输出。MCU 内部故障直接传递给 PMIC 触发安全状态。',
        dc: 'High',
      },
      {
        name: '安全状态控制器（SSC）',
        description: '收集所有监控模块故障，独立控制安全状态输出 SS1/SS2。SSC 与 PMIC 其他部分电气隔离，即使 PMIC 内部故障也能正确进入安全状态。',
        dc: 'High',
      },
      {
        name: '次级安全路径',
        description: '除主安全路径外，提供独立次级路径激活外部安全状态（如切断主继电器、禁用逆变器）。',
        dc: 'High',
      },
      {
        name: 'BIST 自检',
        description: '启动时运行 Built-In Self Test，验证安全机制本身（Bandgap、比较器、监控逻辑）功能正常。',
        dc: 'High',
      },
    ],
    voltageRails: [
      'VBatt 输入（3V~40V）',
      'µC-Supply（QUC）：3.3V/5V @ 600mA',
      'Com-Supply（QCO）：5V @ 200mA（CAN/FlexRay 收发器）',
      'Ref-LDO（QVR）：5V @ 150mA（ADC 参考，高稳定度）',
      'Tracker1/2（QST）：跟踪 QVR（传感器供电）',
      'StandBy-LDO（QSTBY）：3.3V/5V @ 10mA',
      '外部核心供电监控（可选）',
    ],
    typicalApplications: ['AURIX 供电', 'EPS', '制动', 'ADAS', 'EMS', '逆变器'],
    designNotes: 'TLF35584 与 AURIX 是黄金搭档。注意不同后缀的区别：QV 是 VQFN-48，QK 是 LQFP-64；VS1 供 5V MCU，VS2 供 3.3V MCU。开发阶段注意 C14 step 的已知 Errata（如 ROT 在 STANDBY 切换时的瞬态行为）。窗口看门狗的初始解锁序列必须在规定时间内完成。',
  },
  {
    id: 'l9945',
    vendor: 'ST',
    name: 'L9945',
    fullName: 'L9945 8-Channel Configurable MOSFET Predriver',
    category: 'Predriver',
    asilSupport: 'ISO 26262 兼容（系统级）',
    description: '8 通道可配置 MOSFET 预驱动器，支持高边、低边、H 桥和 Peak & Hold 模式。面向发动机管理和安全执行器驱动，提供丰富的诊断和冗余关断能力。',
    keyFeatures: [
      '8 通道可配置预驱动（高边/低边/H 桥/Peak & Hold）',
      '可编程栅极充放电电流（改善 EMI）',
      '每个通道独立诊断（STB/OL/STG）',
      '64 级可编程过流阈值 + 超快关断',
      '双冗余外部禁用引脚（DIS/NDIS）',
      'BIST + HWSC（硬件自检）',
      'CC 看门狗（通信检查）',
      '10-bit ADC（温度、VDD5、VPS）',
      '32-bit SPI，支持 Daisy Chain',
    ],
    safetyMechanisms: [
      {
        name: 'BIST 逻辑自检',
        description: '上电时自动运行 Built-In Self Test，验证内部数字逻辑功能正常。逻辑故障在启动阶段即可被检测。',
        dc: 'High',
      },
      {
        name: 'HWSC 硬件自检',
        description: 'Hardware Self Check 专门验证 VDD5 过压比较器。通过注入已知测试信号，确认比较器阈值和响应正常。',
        dc: 'High',
      },
      {
        name: 'CC 通信检查看门狗',
        description: 'Configurable Communication Check 看门狗监控 SPI 通信。如果在配置时间内未收到有效 SPI 帧，触发安全反应。',
        dc: 'High',
      },
      {
        name: '双冗余禁用路径',
        description: '通过 DIS 和 NDIS 两个独立引脚实现冗余输出禁用。任一引脚有效即可关断所有输出，防止单点失效导致无法关断。',
        dc: 'High',
      },
      {
        name: '每通道独立诊断',
        description: '每个输出通道独立检测短路到电池（STB）、短路到地（STG）、开路（OL）。故障信息锁存到 SPI 寄存器，即使故障已消失也能读取。',
        dc: 'High',
      },
      {
        name: '过流保护',
        description: '支持 VDS 监控（MOSFET 漏源电压）或外部 Shunt 电阻监控。64 个独立可编程阈值，过流时超快关断（硬件级）。',
        dc: 'High',
      },
    ],
    voltageRails: [
      'VPS 电池输入（3.8V~36V）',
      'VDD5 逻辑供电（4.5V~5.5V）',
      'VDD5 和 VPS UV/OV 监控',
    ],
    typicalApplications: ['发动机喷油器驱动', '变速箱电磁阀', 'H 桥电机驱动', '安全执行器'],
    designNotes: 'L9945 的 64 级过流阈值设计非常灵活，但需要根据外接 MOSFET 的 Rds(on) 和负载特性仔细标定。双冗余禁用引脚中，NDIS 只关断通道 1-6；通道 7-8 用于控制"关断后反而不安全"的执行器（如某些常闭阀）。EN6 是第 6 通道的独立硬件使能，可直接关断该通道。DIS/NDIS 推荐连接到 PMIC 的安全输出（FS0B/SS1），形成完整的安全关断链。Daisy Chain SPI 适合多片级联的缸内直喷应用。开发时需要在 _call_init() 中处理看门狗初始化 timing。'
  },
  {
    id: 'pt2001',
    vendor: 'NXP',
    name: 'PT2001',
    fullName: 'PT2001 Programmable Solenoid Controller',
    category: 'Gate Driver',
    asilSupport: 'ISO 26262 合规开发（可达 ASIL-D）',
    description: '可编程螺线管（喷油器）门极驱动控制器，集成 4 个微核实现电流波形自主控制，解放 MCU 算力。面向 GDI/DDI 发动机控制和变速箱阀驱动。',
    keyFeatures: [
      '5 个高边 + 7 个低边预驱动器',
      '4 个可编程微核（6MHz），自主控制电流波形',
      '可编程斜率：12.5V/μs ~ 300V/μs',
      '集成 End-of-Injection（EOI）检测',
      '自动续流控制（freewheeling）',
      '独立 DRVEN 安全使能引脚',
      'Boost 电压支持至 80V',
      '微码加密 + Checksum 保护',
      '16-bit SPI + 中断',
    ],
    safetyMechanisms: [
      {
        name: '集成诊断（5 类故障）',
        description: '每个通道独立检测开路（Open Load）、欠压（UV）、过压（OV）、过流（OC）、过温（OT）。故障通过 SPI 上报并触发中断。',
        dc: 'High',
      },
      {
        name: '独立 DRVEN 安全引脚',
        description: 'DRVEN 是独立于 SPI 的硬件安全使能引脚。即使 MCU 或 SPI 通信故障，拉低 DRVEN 可立即禁用所有输出。',
        dc: 'High',
      },
      {
        name: '微核冗余与校验',
        description: '4 个微核运行相同控制算法，内部交叉校验。微码存储带加密和 Checksum，防止代码篡改和位翻转。',
        dc: 'High',
      },
      {
        name: '过流硬件级关断',
        description: '电流测量模块实时监测螺线管电流，超过阈值时硬件自动关断，响应时间远快于软件轮询。',
        dc: 'High',
      },
      {
        name: 'SPI 通信监控',
        description: '16-bit SPI 带中断反馈（IRQB）。通信异常或寄存器写入错误可触发故障中断。',
        dc: 'Medium',
      },
    ],
    voltageRails: [
      'VBAT 电池供电（12V/24V 系统）',
      'VCC 逻辑供电（3.3V/5V）',
      'VBOOST 升压（最高 80V，高边驱动）',
    ],
    typicalApplications: ['汽油直喷（GDI）', '柴油直喷（DDI）', 'CNG/LNG 发动机', '变速箱电磁阀', '可变气门驱动（VVA）'],
    designNotes: 'PT2001 的核心价值在于将电流波形控制从 MCU 卸载到专用微核。上电后 MCU 通过 SPI 将电流波形配置（CRAM）下载到 PT2001，之后只需发送 START 脉冲即可触发一次完整的喷油控制。DRVEN 必须连接到独立的安全关断路径。微核编程需要使用 NXP 专用工具生成微码。',
  },
  {
    id: 'tc399',
    vendor: 'Infineon',
    name: 'AURIX TC399',
    fullName: 'Infineon AURIX TC399 (TC3xx)',
    category: 'MCU',
    asilSupport: 'ASIL-D',
    description: 'Infineon 旗舰级 32 位多核安全 MCU，6 个 TriCore 处理器最高 300MHz，支持 Lockstep 双核模式。内置 SMU 安全监控单元、EVADC/EDSADC、GTM、ECC、BIST 等完整安全特性，是发动机控制、ADAS 和底盘域控的主流平台。',
    keyFeatures: [
      '6 个 TriCore 处理器（最高 300MHz）',
      'Lockstep 双核模式（CPU0/CPU1 可配置）',
      'SMU（Safety Management Unit）安全监控单元',
      'RAM ECC + Flash ECC',
      'LBIST（启动时逻辑自检）+ MBIST（内存自检）',
      'EVADC（12-bit SAR，最高 2.5Msps）+ EDSADC',
      'GTM（通用定时器模块，支持复杂 PWM）',
      'Safety Watchdog + CPU Watchdog',
      'ERR 引脚输出内部故障到 PMIC',
      '分布式内存保护（DAM/DLMU + MPU）',
    ],
    safetyMechanisms: [
      {
        name: '双核 Lockstep',
        description: 'CPU0 和 CPU1 可配置为 Lockstep 模式，逐周期比较 ALU、寄存器、内存地址线输出。可检测瞬态错误和永久性硬件故障。',
        dc: 'High',
      },
      {
        name: 'SMU 安全监控单元',
        description: '收集 MCU 内部所有安全相关故障（Lockstep 错误、ECC 错误、BIST 失败、看门狗超时等），通过 ERR 引脚输出到外部 PMIC（TLF35584），触发系统级安全反应。',
        dc: 'High',
      },
      {
        name: 'RAM/Flash ECC',
        description: '全片 RAM 和 Flash 带 ECC 保护，可纠正单位错误、检测多位错误。Flash 还包含地址 ECC。',
        dc: 'High',
      },
      {
        name: 'LBIST / MBIST',
        description: '启动时自动运行逻辑 BIST 和内存 BIST，检测制造缺陷和老化故障。LBIST 覆盖核心逻辑，MBIST 覆盖所有 SRAM。',
        dc: 'High',
      },
      {
        name: 'EVADC Mission+Monitor',
        description: '安全相关模拟输入支持双通道冗余采集（Mission + Monitor）。两个通道分配到物理分离的 ADC Group/Kernel，结果由软件比较。',
        dc: 'High',
      },
      {
        name: 'Safety Watchdog',
        description: '独立于 CPU 的安全看门狗，带时间窗口限制。超时未喂狗时通过 SMU 触发内部 alarm，可配置为复位或错误输出。',
        dc: 'High',
      },
    ],
    voltageRails: [
      'VEXT / VDD 核心供电（1.3V，由内部 EVRC 或外部提供）',
      'VDDP3 I/O 供电（3.3V/5V）',
      'VDDM ADC 模拟供电（必须 >500mV 才能释放 PORST）',
      'VAREF ADC 参考电压（通常 5V）',
    ],
    typicalApplications: ['发动机管理（EMS）', 'ADAS 域控制器', '电驱逆变器', '底盘控制（EPS/制动）', 'BMS'],
    designNotes: 'TC399 与 TLF35584 是 Infineon 推荐的黄金搭档：TC399 的 ERR 引脚连接 TLF35584 的 SMUFSP 引脚，形成 MCU 内部故障 → SMU → PMIC → 安全关断的完整链路。Lockstep 通常配置在 CPU0 上运行安全相关任务。SMU alarm 配置是项目关键，每个 alarm 的响应（中断/复位/NMI/ERR 输出）需要仔细设计。注意 VDDM 在启动时必须 >500mV，否则芯片卡在 PORST 状态。EVADC 的 Mission/Monitor 通道必须分配到不同 ADC Group，避免共因失效。',
  },
];

// ============ EGAS 三层监控 ============

export interface EgasLevel {
  level: number;
  name: string;
  nameEn: string;
  description: string;
  responsibility: string;
  typicalMechanisms: string[];
  faultReaction: string;
  hwComponents: string[];
}

export const egasLevels: EgasLevel[] = [
  {
    level: 1,
    name: '功能层',
    nameEn: 'Function Level',
    description: '实现系统的主要控制功能，包括扭矩计算、喷油控制、传感器采集、故障诊断等。包含所有与驾驶性、排放、性能相关的复杂算法。',
    responsibility: '实现预期功能，进行组件级监控（传感器范围检查、执行器诊断），执行故障反应（如跛行回家）。',
    typicalMechanisms: [
      '油门踏板双路信号采集与一致性检查',
      '节气门位置传感器范围与合理性检查',
      '喷油器驱动开路/短路诊断',
      '轨压传感器范围检查',
      '制动信号与油门踏板互锁检查',
    ],
    faultReaction: 'Level 1 自身检测到的故障进入降级模式（如限制扭矩、限制转速）。',
    hwComponents: ['主 MCU', 'SBC/PMIC', '传感器', '执行器驱动'],
  },
  {
    level: 2,
    name: '功能监控层',
    nameEn: 'Function Monitoring Level',
    description: '独立于 Level 1，基于简化物理模型计算"允许扭矩"，与 Level 1 的实际请求扭矩进行比较。如果 Level 1 的请求超出允许范围，判定为故障。',
    responsibility: '监控 Level 1 的输出合理性，防止 Level 1 的软件故障或参数错误导致非预期加速。',
    typicalMechanisms: [
      '扭矩比较：Level 2 根据简化模型计算允许扭矩，与 Level 1 请求比较',
      '加速度比较：Level 2 根据轮速计算实际加速度，与预期比较（柴油）',
      '喷射量监控：Level 2 反向计算实际喷射量，与 Level 1 指令比较',
      '轨压监控：Level 2 独立监控轨压合理性',
    ],
    faultReaction: '检测到 Level 1 故障时，触发 ICO（Ignition Cut Off）或切断喷油，使发动机进入安全状态。',
    hwComponents: ['主 MCU（独立软件模块）', '部分系统使用独立 MCU'],
  },
  {
    level: 3,
    name: '控制器监控层',
    nameEn: 'Controller Monitoring Level',
    description: '完全独立于 Level 1 和 Level 2 的应用逻辑，通过问答式（Question/Answer）通信验证主控制器的硬件和基础软件运行正常。目标是检测 MCU 自身的硬件故障。',
    responsibility: '确保 Level 2 监控功能本身的完整性，检测 MCU 硬件故障（时钟失效、CPU 故障、内存损坏）。',
    typicalMechanisms: [
      '问答式看门狗（Q/A Watchdog）：监控模块提问，MCU 在规定时间内回答',
      'TPU/PCP 触发输出监控：验证定时器单元输出正确',
      '关断路径测试：验证安全关断路径可用',
      'ADC 转换测试：注入已知电压验证 ADC 准确性',
      'AURIX SMU 故障监控：通过 ERR 引脚上报硬件故障',
    ],
    faultReaction: '问答失败或测试不通过时，独立触发安全关断（切断点火/喷油），不依赖主 MCU 配合。',
    hwComponents: ['独立监控芯片（SBC/PMIC 看门狗）', '安全继电器/电源开关', '独立时钟源'],
  },
];

export const egasNotes = {
  summary: 'EGAS（E-Gas Monitoring Concept）是德国车企（BMW、Daimler、VW、Porsche、Audi）联合制定的发动机控制安全监控标准，是 ISO 26262 发布前汽车电子功能安全的基石。其核心是三层纵深防御：Level 1 实现功能，Level 2 监控功能输出，Level 3 监控控制器本身。',
  keyPrinciples: [
    '每一层都独立于上一层，避免共因失效',
    'Level 3 的监控不依赖应用软件，与功能无关',
    '故障反应时间有严格要求（如扭矩监控检测时间基准 ≤500ms）',
    '安全目标是"防止非预期加速"（ASIL-B 典型）',
    '1oo1D 架构：单通道 + 诊断 = 等效冗余',
  ],
  modernRelation: '现代 ASIL-D 系统通常将 EGAS 概念与 ISO 26262 结合：Level 1/2 由主 MCU（如 AURIX Lockstep 双核）实现，Level 3 由安全 PMIC/SBC（TLF35584/FS26）的问答看门狗和 ERR 监控实现。',
};

// ============ 电压监控详细指南 ============

export interface VoltageMonitorGuide {
  rail: string;
  typicalValue: string;
  tolerance: string;
  monitorType: string;
  thresholds: string;
  reactionTime: string;
  designNotes: string;
  chipSupport: string[];
}

export const voltageMonitorGuides: VoltageMonitorGuide[] = [
  {
    rail: 'VBAT 电池电压',
    typicalValue: '12V（乘用车）/ 24V（商用车）',
    tolerance: '±2%',
    monitorType: 'UV/OV 监控',
    thresholds: 'UV: ~6V（冷启动最低）/ OV: ~18V（抛负载）',
    reactionTime: '< 1ms',
    designNotes: '电池电压是所有电源的源头，必须监控。冷启动时电压可能跌至 3V~4.5V，需确认 SBC 的低压工作能力。抛负载（Load Dump）可达 40V，需配合 TVS 保护。',
    chipSupport: ['FS26', 'TLF35584', 'L9945'],
  },
  {
    rail: 'MCU 核心电压（VCORE）',
    typicalValue: '1.0V ~ 1.3V（现代 MCU）/ 3.3V/5V（传统 MCU）',
    tolerance: '±3% ~ ±5%',
    monitorType: '高精度 UV/OV 监控',
    thresholds: 'UV: -5% ~ -7% / OV: +5% ~ +7%',
    reactionTime: '< 100μs',
    designNotes: '核心电压是 MCU 生命线，容差通常最严格。建议使用带独立 Bandgap 的 PMIC 监控（如 TLF35584）。注意上电时序：核心电压必须在 I/O 电压之前稳定。',
    chipSupport: ['FS26（VMON_CORE）', 'TLF35584（QUC）'],
  },
  {
    rail: 'I/O 电压（VDDIO）',
    typicalValue: '3.3V / 5V',
    tolerance: '±5%',
    monitorType: 'UV/OV 监控',
    thresholds: 'UV: -7% ~ -10% / OV: +7% ~ +10%',
    reactionTime: '< 1ms',
    designNotes: 'I/O 电压供 GPIO、通信收发器。I/O 欠压可能导致逻辑电平不匹配，通信误码。I/O 应在核心电压稳定后才上电。',
    chipSupport: ['FS26（LDO1/LDO2）', 'TLF35584（QUC/QCO）'],
  },
  {
    rail: 'ADC 参考电压（VREF）',
    typicalValue: '3.3V / 5V',
    tolerance: '±0.75% ~ ±1%',
    monitorType: '高精度 UV/OV 监控',
    thresholds: 'UV: -3% / OV: +3%',
    reactionTime: '< 1ms',
    designNotes: 'ADC 参考直接影响传感器采集精度，是最关键的模拟电源。需独立于 MCU 负载（避免 MCU 负载跳变引起 VREF 波动）。TLF35584 的 QVR 专为 ADC 参考设计，不受 QUC 负载影响。',
    chipSupport: ['FS26（VREF ±0.75%）', 'TLF35584（QVR ±1%）'],
  },
  {
    rail: '传感器供电（VSENSOR）',
    typicalValue: '5V（跟踪 VREF）',
    tolerance: '±1% ~ ±2%',
    monitorType: 'UV/OV 监控 + 跟踪',
    thresholds: '跟踪 VREF，偏差 < ±1%',
    reactionTime: '< 1ms',
    designNotes: '传感器供电通常使用 Tracker LDO，使其跟踪 VREF。这样传感器输出与 ADC 参考同步变化，减小 ratiometric 误差。Tracker 需监控是否偏离 VREF。',
    chipSupport: ['FS26（TRK1/TRK2）', 'TLF35584（QST1/QST2）'],
  },
  {
    rail: '通信供电（VTRANS）',
    typicalValue: '5V（CAN/FlexRay 收发器）',
    tolerance: '±5%',
    monitorType: 'UV 监控',
    thresholds: 'UV: -10%',
    reactionTime: '< 10ms',
    designNotes: '通信收发器供电要求相对宽松，但欠压可能导致 CAN 报文错误。通常不需要 OV 监控（收发器自身有保护）。',
    chipSupport: ['TLF35584（QCO）', 'FS26（LDOx）'],
  },
  {
    rail: '上电/下电序列',
    typicalValue: '依芯片而定',
    tolerance: '时序 ±10%',
    monitorType: '序列监控 + PGOOD',
    thresholds: '每路电源的 PGOOD 延迟和顺序',
    reactionTime: '< 10ms',
    designNotes: '上电序列错误是常见失效模式。例如：I/O 在核心电压之前上电可能导致 MCU 引脚倒灌电流。使用 SBC 的 PGOOD 和内部序列控制器管理时序。下电时需确保 RSTB 在电源跌落前有效。',
    chipSupport: ['FS26（内部序列器 + PGOOD）', 'TLF35584（状态机序列）'],
  },
];

export const asilRequirements: AsilRequirement[] = [
  {
    asil: 'QM',
    spfmTarget: '无要求',
    lfmTarget: '无要求',
    pmhfTarget: '无要求',
    description: '质量管理，无功能安全要求。遵循良好的工程实践即可。'
  },
  {
    asil: 'A',
    spfmTarget: '无强制要求',
    lfmTarget: '无强制要求',
    pmhfTarget: '无强制要求',
    description: 'ASIL-A 无强制的架构度量要求。建议实施基本的安全分析（FMEA）。'
  },
  {
    asil: 'B',
    spfmTarget: '≥ 90%',
    lfmTarget: '≥ 60%',
    pmhfTarget: '< 10⁻⁷ /h',
    description: '需满足硬件架构度量，实施系统性的安全分析，选择适当的安全机制。'
  },
  {
    asil: 'C',
    spfmTarget: '≥ 97%',
    lfmTarget: '≥ 80%',
    pmhfTarget: '< 10⁻⁷ /h',
    description: '高完整性要求。需实施更严格的安全机制，包括冗余和高级诊断。'
  },
  {
    asil: 'D',
    spfmTarget: '≥ 99%',
    lfmTarget: '≥ 90%',
    pmhfTarget: '< 10⁻⁸ /h',
    description: '最高完整性等级。通常需要硬件冗余（Lockstep）、高诊断覆盖率、多样性设计。'
  }
];

export const designDimensions: DesignDimension[] = [
  {
    id: 'processing',
    name: '处理单元',
    description: 'CPU/MPU/MCU 核心计算单元',
    color: '#2563eb',
    mechanisms: [
      {
        id: 'lockstep',
        name: '双核锁步',
        nameEn: 'Dual Core Lockstep',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '两个对称处理单元以锁步方式运行，逐周期比较结果。对瞬态错误和 ALU 故障非常有效。',
        implementation: '使用支持 Lockstep 的 MCU（Aurix TC3xx、S32K3、Hercules）。注意分析共因失效。',
        chipExamples: ['Infineon Aurix TC3xx', 'NXP S32K3', 'TI Hercules TMS570'],
        standardRef: 'ISO 26262-5 D.2.3.6'
      },
      {
        id: 'sw-selftest',
        name: '软件自检测试',
        nameEn: 'Self-test by software',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '软件执行测试模式检测处理单元故障。覆盖寄存器、功能单元。对软错误覆盖有限。',
        implementation: '使用 walking-bit 等测试模式定期执行。通常在初始化时运行。',
        chipExamples: ['通用 MCU'],
        standardRef: 'ISO 26262-5 D.2.3.1'
      },
      {
        id: 'hw-selftest',
        name: '硬件支持自检测试',
        nameEn: 'Self-test supported by hardware',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '专用硬件设施支持自检测试，可在门级检测故障。覆盖率高但通常只在初始化时运行。',
        implementation: '使用 BIST、MISR 等硬件机制生成测试输入并检查结果。',
        chipExamples: ['Infineon Aurix TC3xx LBIST', 'FS26 LBIST'],
        standardRef: 'ISO 26262-5 D.2.3.2'
      },
      {
        id: 'sw-diversity',
        name: '软件多样性冗余',
        nameEn: 'Software diversified redundancy',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '同一硬件通道内两套不同软件实现。主路径计算，冗余路径验证。检测到差异时报告故障。',
        implementation: '使用不同算法设计（如 A+B=C vs C-B=A）。需要处理微小差异。',
        chipExamples: ['通用 MCU', 'PT2001 微核交叉校验'],
        standardRef: 'ISO 26262-5 D.2.3.4'
      },
      {
        id: 'reciprocal-compare',
        name: '软件互比较',
        nameEn: 'Reciprocal comparison',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '两个处理单元交换数据，各自用软件比较。允许硬件和软件多样性。',
        implementation: '可使用双核处理器的独立核心。需分析共因失效。',
        chipExamples: ['Infineon Aurix TC3xx', 'Renesas RH850/U2A'],
        standardRef: 'ISO 26262-5 D.2.3.5'
      },
      {
        id: 'config-test',
        name: '配置寄存器测试',
        nameEn: 'Configuration register test',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '读取配置寄存器并与预期值编码比较。不匹配时重新加载。持续错误报告故障。',
        implementation: '仅覆盖配置寄存器。定期读取和验证。',
        chipExamples: ['通用 MCU', 'FS26 OTP 配置校验'],
        standardRef: 'ISO 26262-5 D.2.3.7'
      }
    ]
  },
  {
    id: 'memory',
    name: '内存保护',
    description: 'RAM/Flash/寄存器故障检测',
    color: '#7c3aed',
    mechanisms: [
      {
        id: 'ecc-ram',
        name: 'RAM ECC',
        nameEn: 'ECC for RAM',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '为 RAM 数据添加纠错码，可检测多位错误并纠正单位错误。对瞬态故障非常有效。',
        implementation: '使用带 ECC 控制器的 MCU。注意 ECC 本身也需要保护（SECDED）。',
        chipExamples: ['Infineon Aurix TC3xx', 'NXP S32K3', 'Renesas RH850'],
        standardRef: 'ISO 26262-11 Table 33'
      },
      {
        id: 'ecc-flash',
        name: 'Flash ECC',
        nameEn: 'ECC for Flash',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '为 Flash 数据和地址添加纠错码。检测并纠正位翻转。',
        implementation: '大多数汽车级 MCU 内置 Flash ECC。注意写入时的 ECC 计算。',
        chipExamples: ['Infineon Aurix TC3xx', 'NXP S32K3'],
        standardRef: 'ISO 26262-11 Table 32'
      },
      {
        id: 'mbist',
        name: '存储器 BIST',
        nameEn: 'Memory BIST',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '专用硬件自动生成测试模式检测存储器故障（stuck-at、耦合、transition）。',
        implementation: '通常在初始化时运行。可定期运行（如每个驾驶循环）。',
        chipExamples: ['Infineon Aurix TC3xx MBIST'],
        standardRef: 'ISO 26262-11 Table 29'
      },
      {
        id: 'mpu',
        name: 'MPU',
        nameEn: 'Memory Protection Unit',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '防止软件任务访问未授权的内存区域。检测堆栈溢出、非法写操作。',
        implementation: '配置 MPU 区域和访问权限。与 AUTOSAR OS 集成。',
        chipExamples: ['ARM Cortex-R/M', 'Infineon Aurix TC3xx'],
        standardRef: 'ISO 26262-11 Table 29'
      },
      {
        id: 'stack-monitor',
        name: '堆栈溢出检测',
        nameEn: 'Stack overflow detection',
        diagnosticCoverage: 'Low',
        dcValue: '~60%',
        description: '在堆栈边界加载预定义值，定期检查是否改变。改变则检测到溢出。',
        implementation: '若 MPU 控制堆栈边界写操作，则不需要此测试。',
        chipExamples: ['通用 MCU'],
        standardRef: 'ISO 26262-5 D.2.3.8'
      }
    ]
  },
  {
    id: 'power',
    name: '电源监控',
    description: '过压/欠压/掉电检测与上电序列',
    color: '#dc2626',
    mechanisms: [
      {
        id: 'ext-vmon',
        name: '外部独立电压监控 IC',
        nameEn: 'External voltage monitor',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '独立于 MCU 的电压监控芯片，检测过压、欠压、电源跌落。触发复位或安全状态。',
        implementation: '使用 PMIC/SBC（TLF35584、FS26）或窗口比较器型监控 IC。注意监控 IC 自身失效模式。',
        chipExamples: ['Infineon TLF35584', 'NXP FS26', 'TI TPS3702'],
        standardRef: 'ISO 26262-5 D.2.6.2'
      },
      {
        id: 'int-vmon',
        name: '内部电压监控',
        nameEn: 'Internal voltage monitoring',
        diagnosticCoverage: 'Low',
        dcValue: '~60%',
        description: 'MCU 内置电压检测电路。精度较低，只能检测严重电源异常。',
        implementation: '使用 MCU 内置 BOR 或 LVD。不能替代外部监控。',
        chipExamples: ['通用 MCU 内置 BOR'],
        standardRef: 'ISO 26262-5 D.2.6.1'
      },
      {
        id: 'por',
        name: '上电复位 POR',
        nameEn: 'Power-On Reset',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '确保电源稳定前 MCU 不开始执行。防止欠压启动导致的不可预测行为。',
        implementation: '使用带 POR 的 MCU 或外部 POR 电路。注意 POR 阈值和迟滞。',
        chipExamples: ['通用 MCU 内置 POR', 'FS26 RSTB', 'TLF35584 ROT'],
        standardRef: 'ISO 26262-5 D.2.6'
      },
      {
        id: 'power-sequence',
        name: '上电序列监控',
        nameEn: 'Power-up sequence monitoring',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '确保各路电源按正确顺序上电（核心先于 I/O，参考先于传感器）。序列错误触发安全状态。',
        implementation: '使用 SBC/PMIC 内部状态机控制序列。用 PGOOD 信号控制外部负载开关。',
        chipExamples: ['FS26（内部序列器）', 'TLF35584（状态机）'],
        standardRef: 'ISO 26262-5 D.2.6'
      },
      {
        id: 'vref-monitor',
        name: 'ADC 参考电压监控',
        nameEn: 'ADC reference voltage monitoring',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '高精度监控 ADC 参考电压（通常 ±1% 以内）。参考电压漂移直接影响传感器采集精度。',
        implementation: '使用独立 Ref-LDO（如 TLF35584 QVR）。禁止与 MCU 核心共用供电。',
        chipExamples: ['TLF35584（QVR ±1%）', 'FS26（VREF ±0.75%）'],
        standardRef: 'ISO 26262-5 D.2.6'
      }
    ]
  },
  {
    id: 'communication',
    name: '通信安全',
    description: 'CAN/LIN/SPI 数据传输保护',
    color: '#059669',
    mechanisms: [
      {
        id: 'e2e',
        name: 'E2E 端到端保护',
        nameEn: 'End-to-End Protection',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '应用层添加 CRC、序列号、时间戳、计数器，检测消息丢失、重复、乱序、篡改。',
        implementation: '使用 AUTOSAR E2E Profile（1/2/5/7）。E2E 与通信协议独立。',
        chipExamples: ['AUTOSAR E2E Library'],
        standardRef: 'ISO 26262-5 D.2.5.6'
      },
      {
        id: 'crc-hw',
        name: '硬件 CRC',
        nameEn: 'Hardware CRC',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '为数据块添加 CRC 校验。接收方重新计算并与接收到的 CRC 比较。',
        implementation: '使用 MCU 内置 CRC 硬件引擎。多项式需针对故障模式设计。',
        chipExamples: ['通用 MCU 内置 CRC', 'FS26 SPI CRC'],
        standardRef: 'ISO 26262-5 D.2.5.6'
      },
      {
        id: 'timeout',
        name: '超时监控',
        nameEn: 'Timeout monitoring',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '检测通信丢失。如果在预期时间内未收到消息，则报告故障。',
        implementation: '使用看门狗定时器或软件超时。超时值需基于 FTTI。',
        chipExamples: ['通用 MCU 定时器'],
        standardRef: 'ISO 26262-5 D.2.5.8'
      },
      {
        id: 'frame-counter',
        name: '帧计数器',
        nameEn: 'Frame counter',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '每条消息包含递增计数器。接收方检测计数器是否连续。可检测丢失和重复。',
        implementation: '通常与 CRC 和超时监控结合使用。E2E Profile 1/2 包含此机制。',
        chipExamples: ['AUTOSAR E2E Library'],
        standardRef: 'ISO 26262-5 D.2.5.7'
      },
      {
        id: 'bus-redundancy',
        name: '总线冗余',
        nameEn: 'Bus redundancy',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '双通道总线（如双通道 FlexRay）。比较两路信号检测故障。共模失效可降低覆盖率。',
        implementation: '使用双通道通信控制器和物理层。注意物理隔离以减少共因失效。',
        chipExamples: ['Dual Channel FlexRay', 'CAN FD 冗余'],
        standardRef: 'ISO 26262-5 D.2.5.3'
      }
    ]
  },
  {
    id: 'io',
    name: '数字/模拟 I/O',
    description: '输入输出端口故障检测',
    color: '#d97706',
    mechanisms: [
      {
        id: 'read-back',
        name: '输出回读',
        nameEn: 'Read back of output',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '将输出引脚状态回读到输入引脚，与预期值比较。检测 stuck-at 故障和外部短路。',
        implementation: '软件定期回读输出状态。注意回读延迟和端口方向切换。',
        chipExamples: ['通用 GPIO', 'L9945 输出状态 SPI 回读'],
        standardRef: 'ISO 26262-5 D.2.5.9'
      },
      {
        id: 'test-pattern',
        name: '测试模式',
        nameEn: 'Test pattern',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '使用定义测试模式周期性测试输入输出单元。比较观察值与预期值。',
        implementation: '测试模式信息、接收和评估之间需有足够独立性。',
        chipExamples: ['通用 GPIO'],
        standardRef: 'ISO 26262-5 D.2.4.1'
      },
      {
        id: 'input-compare',
        name: '输入比较/表决',
        nameEn: 'Input comparison/voting',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '比较独立输入以确保符合容差范围。可实现 1oo2、2oo3 冗余。',
        implementation: '仅当数据流在诊断测试间隔内变化时有效。适用于安全关键传感器输入。',
        chipExamples: ['冗余传感器接口'],
        standardRef: 'ISO 26262-5 D.2.4.5'
      },
      {
        id: 'multi-channel',
        name: '多通道并行输出',
        nameEn: 'Multi-channel parallel output',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '多通道独立输出，通过外部比较器检测故障。可检测 stuck-at、外部影响、时序故障。',
        implementation: '仅当数据流在诊断测试间隔内变化时有效。故障发生时可直接关闭系统。',
        chipExamples: ['冗余执行器驱动', 'L9945 双冗余禁用'],
        standardRef: 'ISO 26262-5 D.2.4.3'
      }
    ]
  },
  {
    id: 'clock',
    name: '时钟/程序序列',
    description: '时钟失效检测和程序执行监控',
    color: '#0891b2',
    mechanisms: [
      {
        id: 'ext-wdt',
        name: '外部独立看门狗（窗口式）',
        nameEn: 'External watchdog with window',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '独立于 MCU 的看门狗，带时间窗口限制。必须在规定时间窗口内喂狗。',
        implementation: '使用 PMIC/SBC 内置窗口看门狗（TLF35584、FS26）。时间窗口越严格，覆盖率越高。',
        chipExamples: ['Infineon TLF35584', 'NXP FS26', 'TI TPS3823'],
        standardRef: 'ISO 26262-5 D.2.7.2'
      },
      {
        id: 'int-wdt',
        name: '内部看门狗',
        nameEn: 'Internal watchdog',
        diagnosticCoverage: 'Low',
        dcValue: '~60%',
        description: 'MCU 内置看门狗，只检测超时（不检测过早喂狗）。对时钟故障覆盖有限。',
        implementation: '使用 MCU 内置 WDT。不能替代外部独立看门狗。',
        chipExamples: ['通用 MCU 内置 WDT'],
        standardRef: 'ISO 26262-5 D.2.7.1'
      },
      {
        id: 'prog-seq',
        name: '程序序列逻辑监控',
        nameEn: 'Logical monitoring of programme sequence',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '监控程序执行的逻辑顺序。检测导致软件跑序的内部硬件故障。',
        implementation: '使用程序流监控（如 Aurix SRI 错误检测）。需要设计状态机或标记点。',
        chipExamples: ['Infineon Aurix SRI'],
        standardRef: 'ISO 26262-5 D.2.7.3'
      },
      {
        id: 'temporal-logical',
        name: '时序+逻辑组合监控',
        nameEn: 'Temporal and logical monitoring',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '同时监控程序序列的时间和逻辑属性。高覆盖率，可检测时钟故障和程序跑飞。',
        implementation: '问答式看门狗（SBC Challenger Watchdog）。主芯片和 SBC 通过预定义问答序列通信。',
        chipExamples: ['FS26 Challenger WD', 'TLF35584 Q/A Watchdog', 'Bosch CSP'],
        standardRef: 'ISO 26262-5 D.2.7.4'
      }
    ]
  },
  {
    id: 'sensor',
    name: '传感器',
    description: '传感器信号有效性和合理性检查',
    color: '#be185d',
    mechanisms: [
      {
        id: 'sensor-range',
        name: '有效范围检查',
        nameEn: 'Sensor valid range check',
        diagnosticCoverage: 'Low',
        dcValue: '~60%',
        description: '检查传感器读数是否在物理合理范围内。可检测对地/电源短路和部分开路。',
        implementation: '软件中设置 ADC 读数上下限。超出范围则报告故障。',
        chipExamples: ['通用 ADC'],
        standardRef: 'ISO 26262-5 D.2.8.1'
      },
      {
        id: 'sensor-corr',
        name: '相关性检查',
        nameEn: 'Sensor correlation check',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '比较多个相关传感器读数。检测在范围内的故障（stuck-in-range）。',
        implementation: '例如：比较油门踏板双路信号、轮速传感器。需设计合理容差和滤波。',
        chipExamples: ['冗余传感器'],
        standardRef: 'ISO 26262-5 D.2.8.2'
      },
      {
        id: 'sensor-rationality',
        name: '合理性检查',
        nameEn: 'Sensor rationality check',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '基于物理模型、逻辑规则或能量平衡，验证传感器读数的合理性。不仅仅是梯度检查，而是多维度交叉验证。发动机控制中最核心的非冗余诊断手段。',
        implementation: '常用方法：1）速率校验——变化速率超物理极限则故障（如冷却液温度 1 秒内跳变 50°C）；2）逻辑校验——互斥信号不能同时有效（如刹车+油门）；3）模型校验——基于物理模型预测期望值，与实际值比较（如喷油量+进气量→预测排气温度）；4）能量平衡——进气流量+喷油量→推算冷却液温度趋势；5）稳态交叉——冷启动时冷却液温度≈(环境温度+进气温度)/2。',
        chipExamples: ['发动机控制算法', 'AURIX EVADC Plausibility Check'],
        standardRef: 'ISO 26262-5 D.2.8.3'
      },
      {
        id: 'sensor-cross-check',
        name: '功能交叉验证（非冗余诊断）',
        nameEn: 'Functional cross-check without hardware redundancy',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '不依赖硬件冗余传感器，而是利用系统中已有的其他传感器和物理关系推断预期值。发动机控制中资源有限，不可能所有通道都做硬件冗余，这是性价比最高的替代方案。',
        implementation: '实际案例：1）无冗余冷却液温度传感器→用环境温度+进气温度交叉验证（冷启动时三者应接近）；2）无冗余排气温度传感器→用喷油量+进气量+转速的燃烧模型推算；3）无冗余轨压传感器→用喷油脉宽+发动机转速的燃油消耗模型反推；4）节气门位置→与进气歧管压力+空气流量换算的空气流量比较；5）DOC 前后温度传感器→比较温差是否在合理范围（反映催化器状态）。',
        chipExamples: ['发动机控制策略', 'Bosch EGAS 扭矩监控'],
        standardRef: 'ISO 26262-5 D.2.8.3'
      },
      {
        id: 'tc399-adc',
        name: 'Aurix TC3xx ADC 安全采集配置',
        nameEn: 'Aurix TC3xx EVADC Safe Acquisition',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: 'Aurix TC3xx 的 EVADC 支持 Mission（功能）+ Monitor（监控）双通道冗余采集。安全相关模拟输入需要配置在不同 ADC 内核/组中，实现物理隔离，避免共因失效。',
        implementation: '关键要求：1）Mission 和 Monitor 通道必须分配到物理分离的 ADC Group（甚至不同 ADC Kernel），避免同一转换器故障同时破坏两个通道；2）EVADC 内置 PLAUSIBILITY 检查比较 Mission/Monitor 结果；3）VAREF_PLAUSIBILITY 验证 ADC 参考电压；4）Converter/Multiplexer Diagnostics 可测试 ADC 自身；5）VDDM（ADC 模拟供电）启动时必须 >500mV，否则 PORST 无法释放。',
        chipExamples: ['Infineon Aurix TC399 EVADC', 'Aurix TC3xx EDSADC'],
        standardRef: 'Infineon AN1002 / TC3xx Safety Manual'
      },
      {
        id: 'sensor-test',
        name: '传感器测试模式',
        nameEn: 'Test pattern for sensors',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '向传感器注入已知测试信号，比较输出与预期值。检测传感器和信号链路静态故障。',
        implementation: '在传感器空闲时或诊断模式下注入测试模式。注意不影响正常功能。EVADC 的 Pull-Down Diagnostics 可测试外部连接；Multiplexer Diagnostics 可测试内部模拟开关。',
        chipExamples: ['智能传感器', 'L9945 HWSC', 'Aurix EVADC Diagnostics'],
        standardRef: 'ISO 26262-5 D.2.4.1'
      }
    ]
  },
  {
    id: 'safe-state-path',
    name: '安全关断路径',
    description: 'MCU 跑飞 → PMIC 检测 → 执行器安全关断的完整链路',
    color: '#b91c1c',
    mechanisms: [
      {
        id: 'pmu-wdt-chain',
        name: 'PMIC 窗口看门狗 → 安全输出',
        nameEn: 'PMIC Window Watchdog → Safety Output',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: 'MCU 必须在规定时间窗口内通过 SPI 或专用引脚喂狗。跑飞或软件卡死时，PMIC 的窗口看门狗超时，自动拉低安全输出（FS0B/FS1B 或 SS1/SS2）。',
        implementation: 'FS26 的 FS0B/FS1B 或 TLF35584 的 SS1/SS2 连接到执行器驱动的安全禁用引脚（L9945 DIS/NDIS、PT2001 DRVEN）。安全输出为开漏结构，需外部上拉。',
        chipExamples: ['FS26（FS0B/FS1B）', 'TLF35584（SS1/SS2）'],
        standardRef: 'ISO 26262-5 D.2.7.2'
      },
      {
        id: 'challenger-wd',
        name: '问答式看门狗（Q/A Watchdog）',
        nameEn: 'Question/Answer Watchdog',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: 'PMIC 定期向 MCU 发送问题（伪随机序列），MCU 必须在时限内计算并返回正确答案。仅喂狗不够，必须正确应答。可检测 CPU 故障、时钟故障、严重软件错误。',
        implementation: 'FS26 Challenger Watchdog 或 TLF35584 Q/A Watchdog。MCU 软件需集成问答算法，通常在安全相关任务中执行。注意：初始化阶段需在规定时间内完成首次解锁。',
        chipExamples: ['FS26 Challenger WD', 'TLF35584 Q/A Watchdog'],
        standardRef: 'ISO 26262-5 D.2.7.4'
      },
      {
        id: 'driver-disable',
        name: '执行器驱动安全禁用',
        nameEn: 'Actuator Driver Safety Disable',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '执行器驱动芯片提供独立于 SPI 的硬件禁用引脚。即使 MCU 和 SPI 全部故障，外部拉低禁用引脚即可立即关断输出。这是安全关断路径的最后一道防线。',
        implementation: 'L9945：DIS（关断 1-6）+ NDIS（关断 1-6）+ EN6（关断 CH6）。PT2001：DRVEN（全局关断）。禁用引脚必须连接到 PMIC 安全输出，不能由 MCU GPIO 单独控制。',
        chipExamples: ['L9945（DIS/NDIS/EN6）', 'PT2001（DRVEN）'],
        standardRef: 'ISO 26262-5 D.2.4.3'
      },
      {
        id: 'safe-state-output',
        name: '安全状态输出设计',
        nameEn: 'Safe State Output Design',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '执行器在"失去控制信号"或"被关断"时必须进入安全状态。安全状态的定义需基于 hazard analysis：节气门→固定小开度（跛行），喷油器→停止喷油，继电器→断开。',
        implementation: '硬件设计需确保：1）安全输出为开漏+外部上拉，PMIC 故障时自动下拉；2）驱动芯片禁用引脚低电平有效，默认通过上拉电阻使能；3）关键执行器使用 HS+LS 驱动而非 HS+GND，防止单边失效。',
        chipExamples: ['L9945 高边+低边配置', '节气门 H 桥驱动'],
        standardRef: 'ISO 26262-3 8.4.3'
      },
      {
        id: 'latent-fault-test',
        name: '关断路径潜伏故障自检',
        nameEn: 'Shut-off Path Latent Fault Test',
        diagnosticCoverage: 'Medium',
        dcValue: '~90%',
        description: '安全关断路径本身也可能失效（如安全输出引脚 stuck-at-high、禁用引脚内部上拉失效）。需定期测试关断路径的有效性。',
        implementation: '在诊断模式下短暂拉低安全输出，验证驱动芯片正确响应（通过 SPI 读取状态）。PT2001 可在 DRVEN 测试模式下验证关断响应。TLF35584 支持 SS1/SS2 的潜伏故障检测。',
        chipExamples: ['FS26（FS0B/FS1B 自检）', 'TLF35584（SS 路径自检）', 'PT2001（DRVEN 测试）'],
        standardRef: 'ISO 26262-5 D.2.7.5'
      }
    ]
  },
  {
    id: 'chip-diagnostics',
    name: '典型芯片诊断',
    description: '主流安全芯片的诊断机制对比',
    color: '#4338ca',
    mechanisms: [
      {
        id: 'fs26-overview',
        name: 'NXP FS26 安全 SBC',
        nameEn: 'FS26 Safety System Basis Chip',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '集成多路电源、窗口看门狗、ABIST/LBIST、FCCU 接口、安全输出。通过 AMUX 监控 6 路以上电压，OTP 配置不可更改。',
        implementation: '与 S32K3 搭配使用。VCORE 外接负载开关，PGOOD 控制上电时序。开发阶段使用 Emulation Mode。',
        chipExamples: ['NXP FS2600 系列', 'KITFS26AEEVM 评估板'],
        standardRef: 'NXP FS26 Safety Manual'
      },
      {
        id: 'tle35584-overview',
        name: 'Infineon TLF35584 安全 PMIC',
        nameEn: 'TLF35584 OPTIREG PMIC',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '双 Bandgap 架构，所有电源轨独立 UV/OV 监控。功能看门狗 + 窗口看门狗双重防护。ERR 引脚连接 AURIX SMU。安全状态控制器（SSC）电气隔离。',
        implementation: '专为 AURIX TC2x/TC3x 设计。注意 VS1/VS2（5V/3.3V）和后缀（QV/QK）选择。窗口看门狗解锁序列需在规定时间内完成。',
        chipExamples: ['TLF35584QVVS1', 'TLF35584QVVS2', 'TLF35584QKVS1/2'],
        standardRef: 'Infineon TLF35584 Safety Manual'
      },
      {
        id: 'l9945-overview',
        name: 'ST L9945 MOSFET 预驱动',
        nameEn: 'L9945 8-Channel Predriver',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '8 通道可配置预驱动，每通道独立诊断（STB/STG/OL）。BIST + HWSC + CC 看门狗。NDIS 关断通道 1-6；EN6 独立关断 CH6。64 级过流阈值。',
        implementation: '过流阈值需根据外接 MOSFET Rds(on) 和负载特性标定。NDIS 仅关断 CH1-6；CH7-8 用于"关断后反而不安全"的执行器（如常闭阀）。EN6 可独立关断 CH6。DIS/NDIS 连接到 PMIC 安全输出（FS0B/SS1）。',
        chipExamples: ['L9945TR', 'L9945 评估板'],
        standardRef: 'ST L9945 Datasheet'
      },
      {
        id: 'pt2001-overview',
        name: 'NXP PT2001 喷油器驱动',
        nameEn: 'PT2001 Programmable Solenoid Controller',
        diagnosticCoverage: 'High',
        dcValue: '~99%',
        description: '4 微核自主控制电流波形，集成 EOI 检测。5 类故障诊断（OL/UV/OV/OC/OT）。独立 DRVEN 安全引脚。微码加密 + Checksum。',
        implementation: '上电后通过 SPI 下载电流波形配置（CRAM）。DRVEN 连接独立安全路径。微核编程使用 NXP 专用工具。',
        chipExamples: ['MC33PT2001HAE', 'MC33PT2001MAE', 'MC33PT2001HMAE'],
        standardRef: 'NXP PT2001 Safety Manual'
      }
    ]
  }
];

export const pitfalls: Pitfall[] = [
  {
    id: 'p1',
    dimensionId: 'processing',
    title: 'Lockstep 只覆盖 ALU，没覆盖内存和总线',
    scenario: 'ASIL-D 项目使用双核 Lockstep MCU，但只比较了 ALU 输出，没有比较内存地址线和配置寄存器。',
    wrongApproach: '认为 Lockstep 默认覆盖整个处理器，不做额外的内存保护。',
    correctApproach: '分析 Lockstep 的比较点，确保覆盖寄存器、内存地址线、中断控制器。必要时补充 ECC 和配置寄存器测试。',
    lesson: 'Lockstep 的覆盖率取决于设计。需查阅芯片手册确认比较范围。'
  },
  {
    id: 'p2',
    dimensionId: 'power',
    title: '外部监控 IC 的失效被忽略',
    scenario: '使用外部电压监控 IC 实现 ASIL-D 电源监控，但 FMEA 中没有分析监控 IC 自身的失效模式。',
    wrongApproach: '认为外部监控 IC 是"安全"的，不分析其失效模式。',
    correctApproach: '外部监控 IC 也是硬件部件，需要分析其失效模式（stuck-at、漂移）。选择带 BIST 的 PMIC（TLF35584/FS26），或使用双 Bandgap 架构降低共因失效。',
    lesson: '安全机制本身也可能失效。ISO 26262-5 9.4.1.2 要求对单点故障提供充分低概率论证。'
  },
  {
    id: 'p3',
    dimensionId: 'clock',
    title: '内部看门狗当作 ASIL-D 的主要安全机制',
    scenario: 'ASIL-D 项目仅使用 MCU 内置看门狗，没有外部独立看门狗。',
    wrongApproach: '认为内置看门狗足够，因为芯片厂商说它是"汽车级"的。',
    correctApproach: 'ASIL-D 必须使用外部独立看门狗（如 FS26/TLF35584 内置）。内置看门狗与 MCU 共享时钟和电源，存在共因失效。',
    lesson: '内置看门狗的诊断覆盖率较低（~60%），且存在共因失效风险。ASIL-C/D 必须使用 PMIC/SBC 的独立看门狗。'
  },
  {
    id: 'p4',
    dimensionId: 'communication',
    title: 'CRC 覆盖范围不够',
    scenario: 'CAN 通信使用标准 CRC，但 CRC 多项式没有针对 CAN 控制器的故障模式优化。',
    wrongApproach: '使用通信协议默认的 CRC，认为它覆盖了所有故障模式。',
    correctApproach: 'CRC 多项式应针对底层硬件的更可能的通信故障模式设计（如突发错误）。必要时使用 E2E 保护。',
    lesson: 'CRC 的覆盖率取决于数据长度、CRC 位数和多项式。'
  },
  {
    id: 'p5',
    dimensionId: 'memory',
    title: 'ECC 只覆盖了数据位，没覆盖地址位',
    scenario: 'RAM ECC 只保护了数据内容，但地址解码器的故障没有被检测。',
    wrongApproach: '认为 ECC 覆盖了所有 RAM 故障。',
    correctApproach: '分析 ECC 的保护范围。地址线故障可能需要额外的机制（如 MPU、内存分区）。',
    lesson: 'ECC 只覆盖数据位。地址线故障、控制信号故障需要其他机制。'
  },
  {
    id: 'p6',
    dimensionId: 'sensor',
    title: '合理性检查没有考虑物理模型',
    scenario: '温度传感器使用固定范围检查（-40°C 到 150°C），但没有检查变化速率。',
    wrongApproach: '只设置固定范围，认为这就是 plausibility check。',
    correctApproach: '合理性检查应包括范围检查、梯度检查和物理模型检查（如发动机温度变化速率有限）。',
    lesson: 'Plausibility check 的诊断覆盖率取决于检查的全面性。单一范围检查只有 ~60% 覆盖率。'
  },
  {
    id: 'p7',
    dimensionId: 'power',
    title: 'ADC 参考与 MCU 核心共用供电',
    scenario: '设计中将 ADC 参考电压（VREF）直接从 MCU 核心 LDO 分压获得，未使用独立 Ref-LDO。',
    wrongApproach: '认为核心电压稳定，VREF 直接分压即可，省去一颗 LDO。',
    correctApproach: 'VREF 必须使用独立 Ref-LDO（如 TLF35584 QVR 或 FS26 VREF），且不受 MCU 负载跳变影响。否则 MCU 负载变化会引起 VREF 波动，导致传感器采集误差。',
    lesson: 'ADC 参考是精度之源，必须独立供电。Tracker LDO 应跟踪 VREF 而非核心电压。'
  },
  {
    id: 'p8',
    dimensionId: 'chip-diagnostics',
    title: 'SBC 看门狗初始化超时导致复位循环',
    scenario: '使用 FS26/TLF35584 的窗口看门狗，但 MCU 初始化时间超过了看门狗的首次喂狗窗口。',
    wrongApproach: '看门狗配置使用默认值，没有在初始化阶段调整窗口或先禁用看门狗。',
    correctApproach: '初始化阶段先配置看门狗窗口（延长首次超时），或先进入 Debug Mode 完成初始化。TLF35584 需要在规定时间内完成窗口解锁序列。',
    lesson: '窗口看门狗的首次超时时间和解锁序列是开发阶段最常见的坑。务必在规格书中确认时序参数。'
  },
  {
    id: 'p9',
    dimensionId: 'safe-state-path',
    title: '安全关断路径由 MCU GPIO 控制',
    scenario: 'L9945 的 DIS/NDIS 或 PT2001 的 DRVEN 连接到 MCU GPIO，而非 PMIC 的安全输出。',
    wrongApproach: '认为 MCU 软件可以主动触发关断，所以用 GPIO 控制禁用引脚即可。',
    correctApproach: '安全关断路径必须独立于 MCU。MCU 跑飞时软件已不可信，只有 PMIC 的硬件安全输出（FS0B/SS1）能可靠关断执行器。MCU GPIO 可作为辅助，不能作为唯一路径。',
    lesson: '安全关断路径的独立性是 ASIL-D 的核心要求。如果关断依赖 MCU，MCU 跑飞时等于没有关断。'
  },
  {
    id: 'p10',
    dimensionId: 'safe-state-path',
    title: '重要执行器使用 HS+GND 而非 HS+LS',
    scenario: '喷油器或安全阀只用高边开关+接地控制，没有低边开关。',
    wrongApproach: '认为高边开关失效概率低，省去低边开关以节约成本。',
    correctApproach: '安全相关执行器应使用 HS+LS 全桥或半桥控制。高边失效短路到电源时，低边仍可关断；低边失效短路到地时，高边仍可关断。单边驱动缺少这种冗余。',
    lesson: 'HS+LS 提供了故障容错的第二道防线。单边驱动在开关失效时无法进入安全状态。'
  },
  {
    id: 'p11',
    dimensionId: 'safe-state-path',
    title: '执行器断电后不是安全状态',
    scenario: '节气门执行器在失去 PWM 控制信号后，弹簧使其回到全关位置（0°），导致发动机熄火。',
    wrongApproach: '认为"不动"就是安全，没有分析失去控制后的物理行为。',
    correctApproach: '执行器的安全状态必须在设计阶段明确定义。节气门应设计为"跛行开度"（如 8°），失去控制后维持小开度使发动机能怠速运行。需通过 H 桥设计或专用跛行机构实现。',
    lesson: '"安全状态"不是主观判断，必须通过 hazard analysis 确定。熄火在某些场景下（如高速行驶）反而更危险。'
  },
  {
    id: 'p12',
    dimensionId: 'safe-state-path',
    title: 'L9945 NDIS 误以为可关断全部 8 通道',
    scenario: '设计中将所有安全执行器接在 L9945 CH1-8，认为 NDIS 可以一键关断所有输出。',
    wrongApproach: '没有阅读数据手册，默认 NDIS 关断全部通道。',
    correctApproach: 'L9945 的 NDIS 只关断 CH1-6。CH7-8 不受 NDIS 控制，专门用于"关断后反而不安全"的执行器（如常闭阀、维持系统压力的安全泵）。安全关键负载必须放在 CH1-6。',
    lesson: '每颗芯片的安全引脚功能必须逐字阅读数据手册。假设和默认是硬件安全设计的大敌。'
  },
  {
    id: 'p13',
    dimensionId: 'sensor',
    title: '合理性检查只做梯度限制，没有物理模型',
    scenario: '冷却液温度传感器只做了"每秒变化不超过 5°C"的梯度检查，但没有与环境温度、进气温度做交叉验证。',
    wrongApproach: '认为梯度检查就是合理性检查，覆盖了 stuck-in-range 故障。',
    correctApproach: '合理性检查是多维度的：梯度检查 + 范围检查 + 物理模型 + 功能交叉验证。冷启动时冷却液温度应与环境温度/进气温度接近；稳态时冷却液温度应高于进气温度。单一维度覆盖率不足。',
    lesson: '梯度检查只能检测突变，无法检测缓变漂移（drift）。必须结合物理模型和功能交叉验证才能达到 ~90% 以上的 DC。'
  },
  {
    id: 'p14',
    dimensionId: 'sensor',
    title: '所有安全通道都追求硬件冗余，成本爆炸',
    scenario: 'ASIL-D 项目中为冷却液温度、进气温度、排气温度、轨压等所有通道都设计了双路传感器，导致 BOM 成本翻倍，线束复杂度急剧上升。',
    wrongApproach: '认为 ASIL-D 必须所有通道硬件冗余，不做取舍。',
    correctApproach: '根据风险评估选择硬件冗余 vs 功能交叉验证。关键通道（如油门踏板、节气门位置）必须硬件冗余；非关键通道（如冷却液温度、排气温度）可用功能交叉验证（如喷油量+进气量模型推算排气温度）。ISO 26262 允许通过诊断达到等效安全等级。',
    lesson: '硬件冗余是最直接的但不是唯一的路径。发动机控制中大量采用功能交叉验证，在成本和安全性之间取得平衡。'
  },
  {
    id: 'p15',
    dimensionId: 'sensor',
    title: 'Aurix TC3xx Mission/Monitor ADC 通道放在同一 Group',
    scenario: '为简化软件配置，将安全相关模拟输入的 Mission 和 Monitor 通道分配到同一个 EVADC Group 中。',
    wrongApproach: '认为同一个 Group 转换更方便同步，不需要跨 Group 配置。',
    correctApproach: 'Mission 和 Monitor 通道必须分配到物理分离的 ADC Group（甚至不同 ADC Kernel），避免共因失效。Infineon 安全手册明确要求物理分离。还需配置 VAREF_PLAUSIBILITY 验证 ADC 参考电压。',
    lesson: '共因失效分析（CCF）是硬件安全设计的核心。Mission 和 Monitor 放在同一 Group，该 Group 的转换器故障会同时破坏两个通道，冗余失效。'
  }
];


// ============ 架构检查清单 ============

export interface ChecklistItem {
  id: string;
  question: string;
  description: string;
  criticality: 'must' | 'should';
  relatedDimension: string;
  hint: string;
}

export interface ChecklistCategory {
  id: string;
  name: string;
  items: ChecklistItem[];
}

export const architectureChecklist: ChecklistCategory[] = [
  {
    id: 'power',
    name: '电源与监控',
    items: [
      {
        id: 'c-p1',
        question: '是否使用外部独立 PMIC/SBC 监控 MCU 电源？',
        description: 'MCU 内置 BOR/POR 不能作为 ASIL-C/D 的主要电源监控手段。',
        criticality: 'must',
        relatedDimension: '电源监控',
        hint: 'FS26/TLF35584 等安全 PMIC 应提供独立于 MCU 的 UV/OV 监控和复位。'
      },
      {
        id: 'c-p2',
        question: 'ADC 参考电压是否使用独立 Ref-LDO？',
        description: 'VREF 必须与 MCU 核心供电分离，避免负载跳变引起采集误差。',
        criticality: 'must',
        relatedDimension: '电源监控',
        hint: 'TLF35584 QVR 或 FS26 VREF 专为 ADC 参考设计，不受 MCU 负载影响。'
      },
      {
        id: 'c-p3',
        question: '上电序列是否正确（核心先于 I/O）？',
        description: 'I/O 在核心之前上电可能导致引脚倒灌电流，损坏 MCU。',
        criticality: 'must',
        relatedDimension: '电源监控',
        hint: '使用 PMIC 内部状态机管理序列，或通过 PGOOD 信号级联外部负载开关。'
      },
      {
        id: 'c-p4',
        question: '是否监控了电池电压（VBAT）？',
        description: 'VBAT 是所有电源的源头，冷启动和抛负载时的极端电压必须被检测。',
        criticality: 'must',
        relatedDimension: '电源监控',
        hint: 'FS26 AMUX 可直接监控 VBAT；TLF35584 预稳压器内部监控输入电压。'
      },
    ]
  },
  {
    id: 'watchdog',
    name: '看门狗与安全路径',
    items: [
      {
        id: 'c-w1',
        question: '是否使用 PMIC/SBC 的独立窗口看门狗？',
        description: 'MCU 内置看门狗与 MCU 共享时钟和电源，存在共因失效，不能作为 ASIL-C/D 的主要安全机制。',
        criticality: 'must',
        relatedDimension: '安全关断路径',
        hint: 'FS26/TLF35584 提供独立于 MCU 的窗口看门狗，带独立时钟源。'
      },
      {
        id: 'c-w2',
        question: '看门狗安全输出是否直接连接到执行器驱动的禁用引脚？',
        description: '安全关断路径必须独立于 MCU。MCU GPIO 控制禁用引脚在 MCU 跑飞时失效。',
        criticality: 'must',
        relatedDimension: '安全关断路径',
        hint: 'FS0B/SS1 → L9945 DIS/NDIS；FS0B/SS1 → PT2001 DRVEN。不要经过 MCU GPIO。'
      },
      {
        id: 'c-w3',
        question: '是否定期测试安全关断路径的有效性（潜伏故障检测）？',
        description: '安全输出引脚和禁用引脚可能 stuck-at-high，导致需要关断时无法关断。',
        criticality: 'should',
        relatedDimension: '安全关断路径',
        hint: '在诊断模式下短暂触发安全输出，验证驱动芯片响应。TLF35584/FS26 支持路径自检。'
      },
      {
        id: 'c-w4',
        question: 'L9945 的安全关键负载是否放在 CH1-6？',
        description: 'NDIS 只关断 CH1-6；CH7-8 不受 NDIS 控制。',
        criticality: 'must',
        relatedDimension: '安全关断路径',
        hint: 'CH7-8 仅用于"关断后反而不安全"的执行器（如常闭阀）。CH6 可用 EN6 独立关断。'
      },
    ]
  },
  {
    id: 'actuator',
    name: '执行器设计',
    items: [
      {
        id: 'c-a1',
        question: '安全相关执行器是否使用 HS+LS 控制（而非 HS+GND）？',
        description: 'HS+LS 提供故障冗余：HS 失效短路到电源时 LS 仍可关断；LS 失效短路到地时 HS 仍可关断。',
        criticality: 'must',
        relatedDimension: '安全关断路径',
        hint: 'L9945 可配置为高边+低边驱动。节气门、喷油器等安全执行器推荐全桥或半桥。'
      },
      {
        id: 'c-a2',
        question: '每个执行器的"安全状态"是否已明确定义并通过 hazard analysis 验证？',
        description: '"安全状态"不是主观判断。节气门失去控制后应回到跛行开度而非全关（熄火在高速更危险）。',
        criticality: 'must',
        relatedDimension: '安全关断路径',
        hint: '安全状态需写入安全需求规范（SRS）。硬件设计必须确保断电/关断后物理进入该状态。'
      },
      {
        id: 'c-a3',
        question: '执行器驱动是否提供独立于 SPI 的硬件禁用引脚？',
        description: 'SPI 通信故障时，必须有独立的硬件路径关断执行器。',
        criticality: 'must',
        relatedDimension: '安全关断路径',
        hint: 'PT2001 DRVEN、L9945 DIS/NDIS/EN6 都是硬件禁用引脚，必须连接到 PMIC 安全输出。'
      },
    ]
  },
  {
    id: 'mcu',
    name: 'MCU 与处理单元',
    items: [
      {
        id: 'c-m1',
        question: 'ASIL-C/D 是否使用 Lockstep 双核或等效冗余机制？',
        description: '单核 MCU 要达到 ASIL-D 的 SPFM≥99% 极其困难，通常需要 Lockstep 或外部监控。',
        criticality: 'must',
        relatedDimension: '处理单元',
        hint: 'Aurix TC3xx（Lockstep）、S32K3（Lockstep）是常见选择。'
      },
      {
        id: 'c-m2',
        question: 'RAM/Flash 是否启用了 ECC？',
        description: 'ECC 是检测内存单点故障最有效的机制之一，ASIL-B 以上强烈推荐。',
        criticality: 'must',
        relatedDimension: '内存保护',
        hint: '确认 ECC 覆盖数据位和地址位。地址位故障可能需要 MPU 或额外保护。'
      },
      {
        id: 'c-m3',
        question: '是否配置了 MPU 内存保护单元？',
        description: 'MPU 防止任务越界访问，检测堆栈溢出和非法写操作。',
        criticality: 'should',
        relatedDimension: '内存保护',
        hint: '与 AUTOSAR OS 集成，为每个任务分配独立的内存区域。'
      },
    ]
  },
  {
    id: 'communication',
    name: '通信与诊断',
    items: [
      {
        id: 'c-c1',
        question: '安全相关 CAN 报文是否使用了 E2E 端到端保护？',
        description: '标准 CAN CRC 只覆盖物理层，不覆盖 CAN 控制器和 MCU 之间的传输错误。',
        criticality: 'must',
        relatedDimension: '通信安全',
        hint: 'AUTOSAR E2E Profile 1/2/5/7 提供 CRC + 序列号 + 计数器 + 超时监控。'
      },
      {
        id: 'c-c2',
        question: 'SPI 通信到安全芯片是否带 CRC 或看门狗监控？',
        description: 'PMIC/SBC 与 MCU 的 SPI 通信故障可能导致安全机制失效。',
        criticality: 'should',
        relatedDimension: '通信安全',
        hint: 'FS26 SPI 带 CRC；TLF35584 有 ERR 监控；L9945 有 CC 看门狗。'
      },
    ]
  },
  {
    id: 'sensor',
    name: '传感器输入',
    items: [
      {
        id: 'c-s1',
        question: '安全关键传感器是否采用冗余设计（1oo2 或 2oo3）？',
        description: '单传感器存在 stuck-in-range 故障风险，范围检查无法检测。',
        criticality: 'must',
        relatedDimension: '传感器',
        hint: '油门踏板双路信号、轮速传感器多路采集是典型实践。'
      },
      {
        id: 'c-s2',
        question: '传感器合理性检查是否包含梯度检查和物理模型？',
        description: '仅范围检查无法检测漂移和缓变故障，诊断覆盖率只有 ~60%。',
        criticality: 'should',
        relatedDimension: '传感器',
        hint: '发动机温度变化速率有限、油门踏板与制动踏板互锁都是物理模型应用。'
      },
      {
        id: 'c-s3',
        question: '非关键通道是否使用了功能交叉验证替代硬件冗余？',
        description: '不可能所有通道都做硬件冗余。冷却液温度可通过环境温度+进气温度交叉验证；排气温度可通过燃烧模型推算。',
        criticality: 'should',
        relatedDimension: '传感器',
        hint: '根据风险评估取舍：油门踏板必须硬件冗余；冷却液温度可用功能交叉验证。'
      },
      {
        id: 'c-s4',
        question: 'Aurix TC3xx 安全相关 ADC 通道是否配置 Mission+Monitor 物理分离？',
        description: 'Mission 和 Monitor 放在同一 ADC Group 会导致共因失效，转换器故障同时破坏两个通道。',
        criticality: 'must',
        relatedDimension: '传感器',
        hint: '分配到不同 ADC Kernel/Group。启用 EVADC PLAUSIBILITY、VAREF_PLAUSIBILITY、Converter Diagnostics。'
      },
    ]
  },
];
