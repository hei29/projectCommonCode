const { spawn } = require("child_process");
const fs = require("fs");
const moment = require("moment");
const ProjRequestUtil = require("../util/project-ao");

class RecordCmdRunner {
    static SUCCESS_TAG = "[FINISH]";

    constructor(recordPath, sideRecordPath) {
        this.recordPath = recordPath;
        this.sideRecordPath = sideRecordPath;
    }

    runAsync(cmd, msgHandler = null) {
        console.log("cmd:", cmd);
        this.recordLineMessage(cmd);
        this.child = spawn("/bin/bash", ["-c", cmd]);
        this.addListener(msgHandler);
    }

    addListener(msgHandler) {
        this.child.stdout.on("data", (data) => {
            const dataStr = data.toString();
            console.log(`Output: ${dataStr}`);
            this.recordLineMessage(dataStr);

            // 调用 stdout 钩子
            this.onStdout(dataStr);

            if (msgHandler) {
                msgHandler(this, dataStr);
            }
        });

        this.child.stderr.on("data", (data) => {
            const dataStr = data.toString();
            console.error(`Error: ${dataStr}`);
            this.recordLineMessage(dataStr);

            // 调用 stderr 钩子
            this.onStderr(dataStr);
        });

        this.child.on("exit", (code) => {
            console.log(`Child process exited with code ${code}`);
            this.recordLineMessage(`Child process exited with code ${code}`);

            // 调用退出钩子，子类可以在这里处理错误修复
            this.onExit(code);
        });
    }

    /**
     * stdout 输出钩子方法，子类可以重载此方法来处理标准输出
     * @param {string} message - 标准输出消息
     */
    onStdout(message) {
        // 默认不做任何处理，由子类重载
    }

    /**
     * stderr 输出钩子方法，子类可以重载此方法来处理错误输出
     * @param {string} message - 错误输出消息
     */
    onStderr(message) {
        // 默认不做任何处理，由子类重载
    }

    /**
     * 进程退出钩子方法，子类可以重载此方法来处理退出逻辑
     * @param {number} code - 退出码
     */
    onExit(code) {
        // 默认直接标记成功
        this.success();
    }

    recordMessage(msg) {
        const finalMsg = this.addTime(msg);
        fs.appendFileSync(this.recordPath, finalMsg, "utf8");
        if (this.sideRecordPath) {
            fs.appendFileSync(this.sideRecordPath, finalMsg, "utf8");
        }
    }
    recordLineMessage(msg) {
        this.recordMessage(`${msg}\n`);
    }
    success() {
        this.recordMessage(RecordCmdRunner.SUCCESS_TAG);
    }

    addTime(cmd) {
        return moment().format("YYYY-MM-DD HH:mm:ss") + " " + cmd;
    }
}

/**
 * 带自动修复功能的命令执行器
 * 继承自 RecordCmdRunner，增加了模块错误检测和自动执行 npm run gen-client 的功能
 */
class AutoFixRecordCmdRunner extends RecordCmdRunner {
    static ERROR_PATTERN = /\|XDCFrameErrorCode\|8008\|loadInject error\|Cannot find module '@module\//;

    constructor(recordPath, sideRecordPath, options = {}) {
        super(recordPath, sideRecordPath);
        this.autoFixModuleError = options.autoFixModuleError !== false; // 默认开启自动修复
        this.errorDetected = false;
    }

    /**
     * 重载 stdout 钩子方法，检测模块加载错误
     * @param {string} message - 标准输出消息
     */
    onStdout(message) {
    }

    /**
     * 重载 stderr 钩子方法，检测模块加载错误
     * @param {string} message - 错误输出消息
     */
    onStderr(message) {
        this.checkForModuleError(message);
    }

    /**
     * 检测模块加载错误
     * @param {string} message - 输出消息
     */
    checkForModuleError(message) {
        if (AutoFixRecordCmdRunner.ERROR_PATTERN.test(message)) {
            console.log("检测到模块加载错误！");
            this.recordLineMessage(">>> 检测到模块加载错误: XDCFrameErrorCode 8008");
            this.errorDetected = true;
        }
    }

    /**
     * 重载退出处理方法，在检测到错误时自动执行修复
     * @param {number} code - 退出码
     */
    onExit(code) {
        // 如果检测到错误且开启了自动修复，执行 npm run gen-client
        if (this.errorDetected && this.autoFixModuleError) {
            this.recordLineMessage("检测到模块加载错误，自动执行修复命令...");
            this.runGenClient();
        } else {
            this.success();
        }
    }

    /**
     * 执行 npm run gen-client 修复命令
     * 参考同步代码逻辑，包括切换目录、加载环境、Node 版本检查等
     */
    async runGenClient() {
        this.recordLineMessage(">>> 开始执行: npm run gen-client");

        // 动态导入 AgentUtil（避免循环依赖）
        const AgentUtil = require("../util/agent");
        const moduleDir = AgentUtil.getModulePath();

        // 构建命令列表
        const cmdList = [`cd ${moduleDir}`, `source ~/.bashrc`];

        // 检查是否需要使用 Node 20
        const useNode20 = AgentUtil.isUserNode20();
        if (useNode20) {
            cmdList.push(`nvm install 20 && nvm use 20`);
        }

        // 执行 gen-client
        cmdList.push(`npm run gen-client`);
        cmdList.push(`npm start`);

        const cmd = cmdList.join(" && ");
        this.recordLineMessage(`>>> 执行命令: ${cmd}`);
        let recordFilePath = await ProjRequestUtil.getRecordPath();
        let svrlogPath = await ProjRequestUtil.getServerLogPath();
        const runner = new RecordCmdRunner(recordFilePath, svrlogPath);
        await runner.runAsync(cmd);
    }
}

module.exports = RecordCmdRunner;
module.exports.AutoFixRecordCmdRunner = AutoFixRecordCmdRunner;
