from evalscope import TaskConfig, run_task

# ------------------- 核心配置（完全匹配你的文件）-------------------
task_cfg = TaskConfig(
    # 你的本地模型路径
    model="qwen2.5:3b",          # 只写模型名，不要加 ollama/
    eval_type="openai_api",      # 固定
    api_url="http://127.0.0.1:11434/v1",  # Ollama 默认地址

    # 固定：选择题评测
    datasets=["general_mcq"],

    dataset_args={
        "general_mcq": {
            # 【关键】这里填 文件夹路径，不要写文件名！
            "local_path": r"D:\浏览器下载区\自定义测试集\选这题类型",
            
            # 【关键】subset 写文件名前缀：测试文件
            "subset_list": ["测试文件"],
            
            # 自动读取 测试文件_dev.jsonl 做 3-shot 示例
            "few_shot_num": 3,
        }
    },

    # 只测 2 题
    limit=2,

)

# 启动评测
run_task(task_cfg=task_cfg)