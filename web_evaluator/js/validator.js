// 表单验证模块

// 验证规则
const VALIDATION_RULES = {
    modelPath: {
        required: true,
        pattern: /^[A-Za-z]:\\[^\\]+(?:\\[^\\]+)*$/,
        message: '请输入有效的 Windows 路径格式，例如：D:\\Models\\Qwen2'
    },
    modelId: {
        required: true,
        pattern: /^[a-zA-Z0-9-_]+$/,
        message: '模型 ID 只能包含字母、数字、下划线和连字符'
    },
    apiKey: {
        required: true,
        pattern: /^sk-[a-zA-Z0-9]{20,}$/,
        message: 'API Key 格式不正确'
    },
    apiUrl: {
        required: true,
        pattern: /^https?:\/\/.+$/,
        message: '请输入有效的 URL 地址'
    },
    batchSize: {
        required: true,
        min: 1,
        max: 32,
        message: '批处理大小必须在 1-32 之间'
    },
    maxTokens: {
        required: true,
        min: 1,
        max: 4096,
        message: '最大 Tokens 必须在 1-4096 之间'
    },
    temperature: {
        required: true,
        min: 0,
        max: 1,
        message: '温度必须在 0-1 之间'
    },
    topP: {
        required: true,
        min: 0,
        max: 1,
        message: 'Top-p 必须在 0-1 之间'
    },
    judgeWorkerNum: {
        required: true,
        min: 1,
        max: 16,
        message: '并发数必须在 1-16 之间'
    },
    seed: {
        required: true,
        pattern: /^\d+$/,
        message: '随机种子必须是数字'
    },
    limitPercent: {
        min: 1,
        max: 100,
        message: '百分比必须在 1-100 之间'
    },
    limitCount: {
        min: 1,
        max: 10000,
        message: '条数必须在 1-10000 之间'
    }
};

// 错误信息样式
function showError(fieldId, message) {
    const field = document.getElementById(fieldId) || document.querySelector(`[name="${fieldId}"]`);
    if (!field) return;

    // 创建或更新错误提示
    let errorEl = field.parentElement.querySelector('.error-message');
    if (!errorEl) {
        errorEl = document.createElement('div');
        errorEl.className = 'error-message';
        field.parentElement.appendChild(errorEl);
    }

    errorEl.textContent = message;
    field.classList.add('error');

    // 显示工具提示
    showTooltip(field, message);
}

// 清除错误信息
function clearError(fieldId) {
    const field = document.getElementById(fieldId) || document.querySelector(`[name="${fieldId}"]`);
    if (!field) return;

    const errorEl = field.parentElement.querySelector('.error-message');
    if (errorEl) {
        errorEl.remove();
    }
    field.classList.remove('error');

    // 清除工具提示
    hideTooltip(field);
}

// 验证单个字段
function validateField(fieldId, value) {
    const rule = VALIDATION_RULES[fieldId];
    if (!rule) return { valid: true };

    // 必填验证
    if (rule.required && (!value || value.trim() === '')) {
        return { valid: false, message: `${getFieldName(fieldId)}不能为空` };
    }

    // 如果值为空且不是必填，则跳过其他验证
    if (!value || value.trim() === '') {
        return { valid: true };
    }

    // 正则表达式验证
    if (rule.pattern && !rule.pattern.test(value)) {
        return { valid: false, message: rule.message };
    }

    // 数值范围验证
    if (rule.min !== undefined || rule.max !== undefined) {
        const num = parseFloat(value);
        if (isNaN(num)) {
            return { valid: false, message: rule.message };
        }
        if (rule.min !== undefined && num < rule.min) {
            return { valid: false, message: rule.message };
        }
        if (rule.max !== undefined && num > rule.max) {
            return { valid: false, message: rule.message };
        }
    }

    return { valid: true };
}

// 获取字段名称
function getFieldName(fieldId) {
    const fieldLabels = {
        modelPath: '模型路径',
        modelId: '模型 ID',
        apiKey: 'API Key',
        apiUrl: 'API 地址',
        batchSize: '批处理大小',
        maxTokens: '最大 Tokens',
        temperature: '温度',
        topP: 'Top-p',
        judgeWorkerNum: '并发数',
        seed: '随机种子',
        limitPercent: '数据量百分比',
        limitCount: '数据量条数'
    };
    return fieldLabels[fieldId] || fieldId;
}

// 验证整个表单
function validateForm() {
    const errors = [];
    let isValid = true;

    // 验证模型配置
    const modelType = document.querySelector('input[name="modelType"]:checked').value;
    if (modelType === 'local') {
        const path = document.getElementById('modelPath').value.trim();
        const result = validateField('modelPath', path);
        if (!result.valid) {
            errors.push(result.message);
            showError('modelPath', result.message);
            isValid = false;
        } else {
            clearError('modelPath');
        }
    } else {
        const modelId = document.getElementById('modelId').value.trim();
        const result = validateField('modelId', modelId);
        if (!result.valid) {
            errors.push(result.message);
            showError('modelId', result.message);
            isValid = false;
        } else {
            clearError('modelId');
        }
    }

    // 验证至少选择一个数据集
    const selectedDatasets = document.querySelectorAll('input[name="datasets"]:checked');
    if (selectedDatasets.length === 0) {
        errors.push('请至少选择一个数据集');
        // 在数据集区域显示错误
        const datasetSection = document.querySelector('.dataset-grid');
        if (datasetSection) {
            datasetSection.style.borderColor = '#f56565';
            const errorDiv = document.createElement('div');
            errorDiv.className = 'dataset-error';
            errorDiv.textContent = '请至少选择一个数据集';
            errorDiv.style.color = '#f56565';
            errorDiv.style.marginTop = '10px';
            errorDiv.style.fontSize = '0.875rem';
            datasetSection.appendChild(errorDiv);
        }
        isValid = false;
    } else {
        // 清除错误状态
        const datasetSection = document.querySelector('.dataset-grid');
        if (datasetSection) {
            datasetSection.style.borderColor = '';
            const errorDiv = datasetSection.querySelector('.dataset-error');
            if (errorDiv) {
                errorDiv.remove();
            }
        }
    }

    // 验证裁判配置
    const judgeStrategy = document.getElementById('judgeStrategy').value;
    if (judgeStrategy === 'LLM') {
        // 验证裁判模型
        const judgeModelId = document.getElementById('judgeModelId').value;
        if (judgeModelId === 'custom') {
            const customModelId = document.getElementById('customJudgeModel').value.trim();
            const result = validateField('modelId', customModelId);
            if (!result.valid) {
                errors.push('请输入自定义模型 ID');
                showError('customJudgeModel', result.message);
                isValid = false;
            } else {
                clearError('customJudgeModel');
            }
        }

        // 验证 API Key
        const apiKey = document.getElementById('apiKey').value.trim();
        const result = validateField('apiKey', apiKey);
        if (!result.valid) {
            errors.push(result.message);
            showError('apiKey', result.message);
            isValid = false;
        } else {
            clearError('apiKey');
        }

        // 验证 API URL
        const apiProvider = document.getElementById('apiProvider').value;
        let apiUrl;
        if (apiProvider === 'custom') {
            apiUrl = document.getElementById('customApiUrl').value.trim();
            const result = validateField('apiUrl', apiUrl);
            if (!result.valid) {
                errors.push('请输入有效的 API 地址');
                showError('customApiUrl', result.message);
                isValid = false;
            } else {
                clearError('customApiUrl');
            }
        }

        // 验证并发数
        const workerNum = document.getElementById('judgeWorkerNum').value;
        const result = validateField('judgeWorkerNum', workerNum);
        if (!result.valid) {
            errors.push(result.message);
            showError('judgeWorkerNum', result.message);
            isValid = false;
        } else {
            clearError('judgeWorkerNum');
        }
    }

    // 验证生成配置
    const batchSize = document.getElementById('batchSize').value;
    const result = validateField('batchSize', batchSize);
    if (!result.valid) {
        errors.push(result.message);
        showError('batchSize', result.message);
        isValid = false;
    } else {
        clearError('batchSize');
    }

    const maxTokens = document.getElementById('maxTokens').value;
    const result2 = validateField('maxTokens', maxTokens);
    if (!result2.valid) {
        errors.push(result2.message);
        showError('maxTokens', result2.message);
        isValid = false;
    } else {
        clearError('maxTokens');
    }

    const temperature = document.getElementById('temperature').value;
    const result3 = validateField('temperature', temperature);
    if (!result3.valid) {
        errors.push(result3.message);
        showError('temperature', result3.message);
        isValid = false;
    } else {
        clearError('temperature');
    }

    const topP = document.getElementById('topP').value;
    const result4 = validateField('topP', topP);
    if (!result4.valid) {
        errors.push(result4.message);
        showError('topP', result4.message);
        isValid = false;
    } else {
        clearError('topP');
    }

    // 验证数据量限制
    const limitType = document.querySelector('input[name="limitType"]:checked').value;
    if (limitType === 'percent') {
        const limitPercent = document.querySelector('input[name="limitPercent"]').value;
        const result = validateField('limitPercent', limitPercent);
        if (!result.valid) {
            errors.push(result.message);
            showError('limitPercent', result.message);
            isValid = false;
        } else {
            clearError('limitPercent');
        }
    } else if (limitType === 'count') {
        const limitCount = document.querySelector('input[name="limitCount"]').value;
        const result = validateField('limitCount', limitCount);
        if (!result.valid) {
            errors.push(result.message);
            showError('limitCount', result.message);
            isValid = false;
        } else {
            clearError('limitCount');
        }
    }

    return { isValid, errors };
}

// 显示工具提示
function showTooltip(field, message) {
    // 移除已存在的提示
    hideTooltip(field);

    const tooltip = document.createElement('div');
    tooltip.className = 'field-tooltip';
    tooltip.textContent = message;

    field.parentElement.style.position = 'relative';
    field.parentElement.appendChild(tooltip);

    // 定位提示
    const rect = field.getBoundingClientRect();
    tooltip.style.top = '-40px';
    tooltip.style.left = '0';
    tooltip.style.width = field.offsetWidth + 'px';
}

// 隐藏工具提示
function hideTooltip(field) {
    const tooltip = field.parentElement.querySelector('.field-tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// 实时验证
document.addEventListener('DOMContentLoaded', function() {
    // 为所有输入字段添加实时验证
    Object.keys(VALIDATION_RULES).forEach(fieldId => {
        const field = document.getElementById(fieldId) || document.querySelector(`[name="${fieldId}"]`);
        if (field) {
            field.addEventListener('blur', function() {
                const value = field.value.trim();
                const result = validateField(fieldId, value);
                if (!result.valid) {
                    showError(fieldId, result.message);
                } else {
                    clearError(fieldId);
                }
            });

            // 输入时清除错误
            field.addEventListener('input', function() {
                clearError(fieldId);
            });
        }
    });

    // 特殊验证
    // 模型类型切换时的验证
    document.querySelectorAll('input[name="modelType"]').forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'local') {
                document.getElementById('modelPath').required = true;
                document.getElementById('modelId').required = false;
            } else {
                document.getElementById('modelPath').required = false;
                document.getElementById('modelId').required = true;
            }
        });
    });

    // 数据集验证
    document.querySelectorAll('input[name="datasets"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            // 清除数据集区域的错误
            clearError('datasets');
        });
    });

    // 表单提交验证
    document.getElementById('evalForm').addEventListener('submit', function(e) {
        e.preventDefault();

        const validation = validateForm();
        if (!validation.isValid) {
            // 显示所有错误
            console.error('表单验证失败:', validation.errors);

            // 滚动到第一个错误
            const firstError = document.querySelector('.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }

        return validation.isValid;
    });
});

// 添加错误样式
const style = document.createElement('style');
style.textContent = `
    .error {
        border-color: #f56565 !important;
    }

    .error-message {
        color: #f56565;
        font-size: 0.875rem;
        margin-top: 5px;
        display: block;
    }

    .field-tooltip {
        position: absolute;
        background-color: #f56565;
        color: white;
        padding: 5px 10px;
        border-radius: 4px;
        font-size: 0.875rem;
        z-index: 1000;
        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }

    @media (max-width: 768px) {
        .field-tooltip {
            max-width: 200px;
            word-wrap: break-word;
        }
    }
`;
document.head.appendChild(style);

// 确认函数已加载到全局作用域
console.log('[VALIDATOR] validateForm loaded:', typeof validateForm);
console.log('[VALIDATOR] validateField loaded:', typeof validateField);
console.log('[VALIDATOR] showError loaded:', typeof showError);
console.log('[VALIDATOR] clearError loaded:', typeof clearError);