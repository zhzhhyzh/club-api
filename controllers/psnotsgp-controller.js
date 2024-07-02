// Import
const db = require("../models");
const _ = require("lodash");
const { v4: uuidv4 } = require('uuid');
const sequelize = require("sequelize")

// Table File
const psnotsgp = db.psnotsgp;
const psnotsgh = db.psnotsgh;
const psnotsgr = db.psnotsgr;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Constant
const genConfig = require("../constant/generalConfig");

// Input Validation
const validateSegmentParInput = require('../validation/psnotsgp-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (!_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { pssegcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pssegcde: req.query.search },
                { pssegdsc: { [Op.like]: '%' + req.query.search + '%' } },
                { pssegdsc: req.query.search },
            ]
        }
    }

    if (req.query.pssegsts && !_.isEmpty(req.query.pssegsts)) option.pssegsts = req.query.pssegsts;

    const { count, rows } = await psnotsgp.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['pssegcde', 'ASC']],
        where: option,
        raw: true, attributes: [['pssegcde', 'id'], 'pssegcde', 'pssegdsc', 'psseglds', 'pssegsts']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.pssegsts)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pssegsts);
            obj.pssegstsdsc = description.prgedesc ? description.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psnotsgp', key: ['pssegcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id || _.isEmpty(req.query.id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await psnotsgp.findOne({
            where: {
                pssegcde: req.query.id,
            }, raw: true
        }).then(async notsgp => {
            if (notsgp) {
                let rulesHeaderArray = [];

                // Find Rules
                let rulesHeader = await psnotsgh.findAll({
                    where: {
                        pssegcde: notsgp.pssegcde
                    }, raw: true
                });

                for (var i = 0; i < rulesHeader.length; i++) {
                    let header = rulesHeader[i];

                    // Find Rules
                    let rules = await psnotsgr.findAll({
                        where: {
                            pssghcde: header.pssghcde
                        }, raw: true
                    });

                    let rulesArray = [];
                    for (var j = 0; j < rules.length; j++) {
                        rulesArray.push({ id: rules[j].pssgrsqn, field: rules[j].pssgrfld, operator: rules[j].pssgropr, value: rules[j].pssgrval, condition: rules[j].pssgrncd })
                    }

                    rulesHeaderArray.push({ id: rulesHeader[i].pssghcde, group: rulesHeader[i].pssghgrp, condition: rulesHeader[i].pssghncd, ruleArray: rulesArray })
                }

                notsgp.rules = rulesHeaderArray;
                return returnSuccess(200, notsgp, res);
            } else return returnError(req, 500, 'NORECORDFOUND', res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    try {
        // Validation
        const { errors, isValid } = validateSegmentParInput(req.body, 'A');
        if (!isValid) return returnError(req, 400, errors, res);

        // Check Duplicate
        let exist = await psnotsgp.findOne({
            where: {
                pssegcde: req.body.pssegcde
            }, raw: true
        });
        if (exist) return returnError(req, 500, 'RECORDEXISTS', res);
        const t = await connection.sequelize.transaction();

        await psnotsgp.create({
            pssegcde: req.body.pssegcde,
            pssegdsc: req.body.pssegdsc,
            psseglds: req.body.psseglds,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm
        }, { transaction: t }).then(async () => {
            // Create Rules Header and Rules
            let err_ind = false;
            for (var i = 0; i < req.body.rules.length; i++) {
                let rule = req.body.rules[i];
                await psnotsgh.create({
                    pssegcde: req.body.pssegcde,
                    pssghcde: uuidv4(),
                    pssghgrp: rule.group,
                    pssghncd: rule.condition,
                }, { transaction: t }).then(async (data) => {
                    let created = data.get({ plain: true });
                    for (var j = 0; j < rule.ruleArray.length; j++) {
                        let ruleItem = rule.ruleArray[j];
                        await psnotsgr.create({
                            pssghcde: created.pssghcde,
                            pssgrsqn: (j + 1),
                            pssgrfld: ruleItem.field,
                            pssgropr: ruleItem.operator,
                            pssgrval: ruleItem.value,
                            pssgrncd: ruleItem.condition,
                        }, { transaction: t }).catch(err => {
                            err_ind = true;
                            console.log("Create Rules [" + j + "] Error", err);
                        });
                        if (err_ind) break;
                    }
                }).catch(err => {
                    err_ind = true;
                    console.log("Create Rules Header [" + i + "] Error", err);
                });
                if (err_ind) break;
            }
            if (err_ind) {
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }

            await t.commit();
            // common.writeMntLog('psnotsgr', null, null, req.body.pssegcde, 'A', req.user.psusrunm, '', req.body.pssegcde)
            common.writeMntLog('psnotsgp', null, null, req.body.pssegcde, 'A', req.user.psusrunm, '', req.body.pssegcde);

            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        })

    } catch (err) {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    }
};

exports.update = async (req, res) => {
    try {
        //Validation
        const { errors, isValid } = validateSegmentParInput(req.body, 'C');
        if (!isValid) return returnError(req, 400, errors, res);

        // Validate General Code
        let description = await common.retrieveSpecificGenCodes(req,
            'YESORNO', req.body.pssegsts
        );
        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(
                req,
                400,
                { pssegsts: "INVALIDDATAVALUE" },
                res);
        }

        const notsgp = await psnotsgp.findOne({
            where: {
                pssegcde: req.body.pssegcde,
            },
            raw: true, attributes: { exclude: ['createdAt', 'updatedAt', 'mntuser', 'crtuser'] }
        });

        if (notsgp) {
            let new_update = {
                pssegdsc: req.body.pssegdsc,
                psseglds: req.body.psseglds,
                pssegsts: req.body.pssegsts,
                mntuser: req.user.psusrunm
            };

            const t = await connection.sequelize.transaction();

            await psnotsgp.update(new_update, {
                where: { id: notsgp.id }, transaction: t
            }).catch(err => {
                err_ind = false;
                console.log("Updating Segment [" + notsgp.id + '] Error', err);
            });;

            let updatedHeader = [];
            let err_ind = false;
            let mntlogRuleArr = [];
            let mntlogHeaderRuleArr = [];

            for (var i = 0; i < req.body.rules.length; i++) {
                let rulesObj = req.body.rules[i];
                let ruleHeader = await psnotsgh.findOne({
                    where: {
                        pssegcde: notsgp.pssegcde,
                        pssghcde: rulesObj.id
                    }, raw: true
                });

                let updatedRules = [];
                if (ruleHeader) {
                    let new_headerUpdate = {
                        pssghncd: rulesObj.condition,
                        mntuser: req.user.psusrunm
                    };
                    await psnotsgh.update(new_headerUpdate, {
                        where: { id: ruleHeader.id }, transaction: t
                    }).then(async () => {
                        if (rulesObj.ruleArray.length > 0) {
                            for (var j = 0; j < rulesObj.ruleArray.length; j++) {
                                let ruleItem = rulesObj.ruleArray[j];
                                let rules = await psnotsgr.findOne({
                                    where: {
                                        pssghcde: ruleHeader.pssghcde,
                                        pssgrsqn: ruleItem.id
                                    }, raw: true
                                });

                                if (rules) {
                                    await psnotsgr.update({
                                        pssgrfld: ruleItem.field,
                                        pssgropr: ruleItem.operator,
                                        pssgrval: ruleItem.value,
                                        pssgrncd: ruleItem.condition,
                                    }, {
                                        where: {
                                            id: rules.id
                                        }
                                    }).then(async () => {
                                        //Add updated array
                                        updatedHeader.push(ruleHeader.id);
                                        updatedRules.push(ruleItem.id);

                                        mntlogRuleArr.push({
                                            file: "psnotsgr",
                                            before: rules,
                                            after: await psnotsgr.findByPk(rules.id, { raw: true }),
                                            key: rules.pssghcde + '-' + rules.pssgrsqn,
                                            mode: "C"
                                        });
                                    }).catch(err => {
                                        err_ind = false;
                                        console.log("Updating Rule [" + rules.id + '] Error', err);
                                    });
                                } else {
                                    // Find Last Index
                                    let last_idx = await psnotsgr.findAll({
                                        where: {
                                            pssghcde: ruleHeader.pssghcde,
                                        }, raw: true, transaction: t, order: [['pssgrsqn', 'desc']], limit: 1
                                    });
                                    let next_idx = last_idx && last_idx.length > 0 ? last_idx[0].pssgrsqn + 1 : 1;

                                    // Add Rule
                                    await psnotsgr.create({
                                        pssghcde: ruleHeader.pssghcde,
                                        pssgrsqn: next_idx,
                                        pssgrfld: ruleItem.field,
                                        pssgropr: ruleItem.operator,
                                        pssgrval: ruleItem.value,
                                        pssgrncd: ruleItem.condition,
                                    }, { transaction: t }).then((data) => {
                                        let created = data.get({ plain: true });
                                        //Add updated array
                                        updatedHeader.push(ruleHeader.id);
                                        updatedRules.push(next_idx);

                                        mntlogRuleArr.push({
                                            file: "psnotsgr",
                                            before: null,
                                            after: null,
                                            key: created.pssghcde + '-' + created.pssgrsqn,
                                            mode: "A"
                                        });
                                    }).catch(err => {
                                        err_ind = false;
                                        console.log("Updating Rule [" + next_idx + '] Error', err);
                                    });
                                }
                            }

                            if (updatedRules.length > 0) {
                                // Find to Remove
                                let to_remove = await psnotsgr.findAll({
                                    where: {
                                        pssgrsqn: {
                                            [Op.notIn]: updatedRules
                                        },
                                        pssghcde: ruleHeader.pssghcde,
                                    }, raw: true, transaction: t
                                });

                                //Perform Deletion
                                for (var d = 0; d < to_remove.length; d++) {
                                    let remove = to_remove[d];
                                    await psnotsgr.destroy({
                                        where: {
                                            id: remove.id,
                                        }, transaction: t
                                    }).then(() => {
                                        mntlogRuleArr.push({
                                            file: "psnotsgr",
                                            before: null,
                                            after: null,
                                            key: remove.pssghcde + '-' + remove.pssgrsqn,
                                            mode: "D"
                                        });
                                    }).catch(err => {
                                        console.log("Error Removing Rule [" + remove.id + ']', err);
                                        err_ind = true;
                                    });
                                    if (err_ind) break;
                                }
                            }
                        } else {
                            let findRule = await psnotsgr.findAll({
                                where: {
                                    pssghcde: ruleHeader.pssghcde,
                                }, raw: true
                            });

                            console.log("ALl rule >>>", findRule);
                            for (var a = 0; a < findRule.length; a++) {
                                await psnotsgr.destroy({
                                    where: {
                                        id: findRule[a].id,
                                    }, transaction: t
                                }).then(() => {
                                    mntlogRuleArr.push({
                                        file: "psnotsgr",
                                        before: null,
                                        after: null,
                                        key: findRule[a].pssghcde + '-' + findRule[a].pssgrsqn,
                                        mode: "D"
                                    });
                                }).catch(err => {
                                    console.log("Error Removing Rule [" + findRule[a].id + ']', err);
                                    err_ind = true;
                                });
                            }
                        }

                    }).catch(err => {
                        err_ind = false;
                        console.log("Updating Segment Header [" + ruleHeader.id + '] Error', err);
                    });


                }
                else {
                    await psnotsgh.create({
                        pssegcde: notsgp.pssegcde,
                        pssghcde: uuidv4(),
                        pssghgrp: rulesObj.group,
                        pssghncd: rulesObj.condition,
                    }, { transaction: t }).then(async (data) => {
                        let created = data.get({ plain: true });
                        updatedHeader.push(created.id);
                        mntlogHeaderRuleArr.push({
                            file: "psnotsgh",
                            before: null,
                            after: null,
                            key: created.pssegcde + '-' + created.pssghcde,
                            mode: "A"
                        });
                        for (var j = 0; j < rulesObj.ruleArray.length; j++) {
                            let ruleItem = rulesObj.ruleArray[j];
                            await psnotsgr.create({
                                pssghcde: created.pssghcde,
                                pssgrsqn: (j + 1),
                                pssgrfld: ruleItem.field,
                                pssgropr: ruleItem.operator,
                                pssgrval: ruleItem.value,
                                pssgrncd: ruleItem.condition
                            }, { transaction: t }).then((ruleData) => {
                                let createdRule = ruleData.get({ plain: true });
                                mntlogRuleArr.push({
                                    file: "psnotsgr",
                                    before: null,
                                    after: null,
                                    key: createdRule.pssghcde + '-' + createdRule.pssgrsqn,
                                    mode: "A"
                                });
                            }).catch(err => {
                                err_ind = true;
                                console.log("Create Rules [" + j + "] Error", err);
                            });
                            if (err_ind) break;
                        }
                    }).catch(err => {
                        err_ind = true;
                        console.log("Create Rules Header [" + i + "] Error", err);
                    });
                }
            }

            // Find to Remove Header
            if (updatedHeader.length > 0) {
                let to_removeHeader = await psnotsgh.findAll({
                    where: {
                        id: {
                            [Op.notIn]: updatedHeader
                        },
                        pssegcde: notsgp.pssegcde
                    }, raw: true, transaction: t
                });

                //Perform Deletion
                for (var z = 0; z < to_removeHeader.length; z++) {
                    let remove = to_removeHeader[z];
                    await psnotsgh.destroy({
                        where: {
                            id: remove.id,
                        }, transaction: t
                    }).then(() => {
                        mntlogHeaderRuleArr.push({
                            file: "psnotsgh",
                            before: null,
                            after: null,
                            key: remove.pssegcde + '-' + remove.pssghcde,
                            mode: "D"
                        });
                    }).catch(err => {
                        console.log("Error Removing Rule Header [" + remove.id + ']', err);
                        err_ind = true;
                    });
                    if (err_ind) break;
                }
            } else {
                if (req.body.rules.length === 0) {
                    let ruleHeaderList = await psnotsgh.findAll({
                        where: {
                            pssegcde: notsgp.pssegcde,
                        }, transaction: t
                    });
                    let deletedHeader = [];
                    for (var i = 0; i < ruleHeaderList.length; i++) {
                        let listObj = ruleHeaderList[i];
                        await psnotsgh.destroy({
                            where: {
                                id: listObj.id,
                            }, transaction: t
                        }).then(() => {
                            mntlogHeaderRuleArr.push({
                                file: "psnotsgh",
                                before: null,
                                after: null,
                                key: listObj.pssegcde + '-' + listObj.pssghcde,
                                mode: "D"
                            });

                            deletedHeader.push(listObj.pssghcde);
                        }).catch(err => {
                            console.log("Error Removing Rule Header [" + listObj.id + ']', err);
                            err_ind = true;
                        });
                    }


                    let ruleList = await psnotsgr.findAll({
                        where: {
                            pssghcde: deletedHeader,
                        }, transaction: t
                    });

                    for (var i = 0; i < ruleList.length; i++) {
                        let ruleListObj = ruleList[i];
                        await psnotsgr.destroy({
                            where: {
                                id: ruleListObj.id,
                            }, transaction: t
                        }).then(() => {
                            mntlogRuleArr.push({
                                file: "psnotsgr",
                                before: null,
                                after: null,
                                key: ruleListObj.pssghcde + '-' + ruleListObj.pssgrsqn,
                                mode: "D"
                            });
                        }).catch(err => {
                            console.log("Error Removing Rule [" + ruleListObj.id + ']', err);
                            err_ind = true;
                        });
                    }
                }
            }

            if (err_ind) {
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }

            await t.commit();
            // common.writeMntLog('psnotsgr', updated[i], await psnotsgr.findByPk(updated[i].id), updated[i].pssegcde, "C", req.user.psusrunm);

            common.writeMntLog(
                'psnotsgp',
                notsgp,
                await psnotsgp.findByPk(notsgp.id, { raw: true }),
                notsgp.pssegcde,
                'C',
                req.user.psusrunm
            );

            for (var i = 0; i < mntlogRuleArr.length; i++) {
                common.writeMntLog(mntlogRuleArr[i].file, mntlogRuleArr[i].before, mntlogRuleArr[i].after, mntlogRuleArr[i].key, mntlogRuleArr[i].mode, req.user.psusrunm, "", mntlogRuleArr[i].mode !== "C" ? mntlogRuleArr[i].key : "");
            }

            for (var i = 0; i < mntlogHeaderRuleArr.length; i++) {
                common.writeMntLog(mntlogHeaderRuleArr[i].file, mntlogHeaderRuleArr[i].before, mntlogHeaderRuleArr[i].after, mntlogHeaderRuleArr[i].key, mntlogHeaderRuleArr[i].mode, req.user.psusrunm, "", mntlogHeaderRuleArr[i].mode !== "C" ? mntlogHeaderRuleArr[i].key : "");
            }
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
        } else {
            return returnError(req, 500, "NORECORDFOUND", res);
        }
    } catch (err) {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    }
};

exports.delete = async (req, res) => {
    if (!req.body.id || _.isEmpty('' + req.body.id))
        return returnError(req, 500, "RECORDIDISREQUIRED", res);

    await psnotsgp.findOne({
        where: {
            pssegcde: req.body.id
        }, raw: true
    }).then(async notsgp => {
        if (notsgp) {
            const t = await connection.sequelize.transaction();

            await psnotsgp.destroy({
                where: { id: notsgp.id },
                transaction: t
            }).then(async () => {
                let notsgh = await psnotsgh.findAll({
                    where: {
                        pssegcde: notsgp.pssegcde
                    }, raw: true,
                    attributes: ['pssghcde']
                });

                let newSghRows = [];
                for (var i = 0; i < notsgh.length; i++) {
                    let obj = notsgh[i];
                    newSghRows.push(obj.pssghcde);
                }

                if (notsgh.length > 0) {
                    await psnotsgh.destroy({
                        where: {
                            pssegcde: notsgp.pssegcde
                        },
                        transaction: t
                    }).then(async () => {
                        await psnotsgr.destroy({
                            where: {
                                pssghcde: newSghRows
                            }, transation: t
                        });
                        await t.commit();
                        common.writeMntLog('psnotsgp', null, null, notsgp.pssegcde, 'D', req.user.psusrunm, "", notsgp.pssegcde);
                        return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                    }).catch(async err => {
                        await t.rollback();
                        console.log(err);
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                    });
                } else {
                    await t.commit();
                    common.writeMntLog('psnotsgp', null, null, notsgp.pssegcde, 'D', req.user.psusrunm, "", notsgp.pssegcde);
                    return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                }
            }).catch(async err => {
                await t.rollback()
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else {
            return returnError(req, 500, "NORECORDFOUND", res);
        }
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.preview = async (req, res) => {
    if (!req.query.id || _.isEmpty(req.query.id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        // await psnotsgp.findOne({
        //     where: {
        //         pssegcde: req.query.id,
        //     }, raw: true
        // }).then(async notsgp => {
        //     if (notsgp) {
        //         let rulesHeaderArray = [];
        //         // Find Rules
        //         let rulesHeader = await psnotsgh.findAll({
        //             where: {
        //                 pssegcde: notsgp.pssegcde
        //             }, raw: true
        //         });
        //         for (var i = 0; i < rulesHeader.length; i++) {
        //             let header = rulesHeader[i];

        //             // Find Rules
        //             let rules = await psnotsgr.findAll({
        //                 where: {
        //                     pssghcde: header.pssghcde
        //                 }, raw: true
        //             });

        //             let rulesArray = [];
        //             for (var j = 0; j < rules.length; j++) {
        //                 rulesArray.push({ id: rules[j].pssgrsqn, field: rules[j].pssgrfld, operator: rules[j].pssgropr, value: rules[j].pssgrval })
        //             }

        //             rulesHeaderArray.push({ id: rulesHeader[i].pssghcde, ruleArray: rulesArray })
        //         }

        //         let SQL_From = "FROM pscifmas ";
        //         let SQL_Where = "WHERE ";
        //         let SQL_Columns = "* ";
        //         if (rulesHeaderArray.length > 0) {
        //             let headerString = "";
        //             for (var i = 0; i < rulesHeaderArray.length; i++) {
        //                 let headerObj = rulesHeaderArray[i];
        //                 let rulesString = "";
        //                 for (var j = 0; j < headerObj.ruleArray.length; j++) {
        //                     let ruleObj = headerObj.ruleArray[j];
        //                     if (rulesString === "") {
        //                         rulesString = ruleObj.field + convertOperator(ruleObj.operator) + "'" + ruleObj.value + "'";
        //                     } else {
        //                         rulesString += " AND " + ruleObj.field + convertOperator(ruleObj.operator) + "'" + ruleObj.value + "'";
        //                     }
        //                 }
        //                 if (headerString === "") {
        //                     headerString = "(" + rulesString + ")";
        //                 } else {
        //                     headerString += " OR (" + rulesString + ")";
        //                 }
        //             }
        //             SQL_Where += headerString;
        //             let SQL_Query = "SELECT " + SQL_Columns + SQL_From + SQL_Where + ";";
        //             const rows = await connection.sequelize.query(SQL_Query, { type: sequelize.QueryTypes.SELECT });

        //             if (rows.length > 0) return returnSuccess(200, { total: rows.length, data: rows, extra: { file: 'psusrprf', key: ['pscifuid'] } }, res);
        //             else return returnSuccess(200, { total: 0, data: [] }, res);
        //         } else {
        //             return returnSuccess(200, { total: 0, data: [] }, res);
        //         }

        //     } else return returnError(req, 500, 'NORECORDFOUND', res);
        // }).catch(err => {
        //     console.log(err);
        //     return returnError(req, 500, "UNEXPECTEDERROR", res);
        // });
        let rows = await common.retrieveRecipientsBySegmentRules(req.query.id);
        if (rows.length > 0) return returnSuccess(200, { total: rows.length, data: rows, extra: { file: 'psusrprf', key: ['pscifuid'] } }, res);
        else return returnSuccess(200, { total: 0, data: [] }, res);
    }

}