"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileAggregationService = void 0;
var FileAggregationService = /** @class */ (function () {
    function FileAggregationService() {
    }
    /**
     * Fetches, aggregates, de-duplicates, and sorts file metadata from multiple CDEs.
     * @param providers List of CDE sources to query.
     * @param projectId The project ID common across all CDEs (simplified assumption).
     */
    FileAggregationService.prototype.aggregateFiles = function (providers, projectId) {
        return __awaiter(this, void 0, void 0, function () {
            var fetchPromises, results, allFiles, dedupedFiles;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        fetchPromises = providers.map(function (provider) {
                            return provider.fetchFiles(projectId, {});
                        });
                        return [4 /*yield*/, Promise.allSettled(fetchPromises)];
                    case 1:
                        results = _a.sent();
                        allFiles = [];
                        results.forEach(function (result) {
                            if (result.status === "fulfilled") {
                                allFiles = allFiles.concat(result.value);
                            }
                            else {
                                console.error("Provider failed to fetch files: ".concat(result.reason));
                                // In production, implement better error handling/logging
                            }
                        });
                        dedupedFiles = this.deduplicateFiles(allFiles);
                        // 3. Sorting: Sort by updatedAt (newest first for a practical list)
                        // The requirement is just "sorted by updatedAt", assuming newest first.
                        dedupedFiles.sort(function (a, b) {
                            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
                        });
                        return [2 /*return*/, dedupedFiles];
                }
            });
        });
    };
    /**
     * De-duplicates files based on (projectId + name), keeping the newest version.
     */
    FileAggregationService.prototype.deduplicateFiles = function (files) {
        var fileMap = new Map();
        for (var _i = 0, files_1 = files; _i < files_1.length; _i++) {
            var file = files_1[_i];
            // Unique key: projectId + name
            var key = "".concat(file.projectId, "-").concat(file.name.toLowerCase());
            var existingFile = fileMap.get(key);
            if (!existingFile ||
                new Date(file.updatedAt) > new Date(existingFile.updatedAt)) {
                // If no file exists, OR the current file is newer, replace the existing one
                fileMap.set(key, file);
            }
        }
        return Array.from(fileMap.values());
    };
    return FileAggregationService;
}());
exports.FileAggregationService = FileAggregationService;
