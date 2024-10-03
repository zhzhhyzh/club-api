const _ = require("lodash");
const db = require("../models");
const prawrkgp = db.prawrkgp;
const prwrkusr = db.prwrkusr;
const psusrprf = db.psusrprf;

const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const sequelize = require('../common/db').sequelize;

// Input Validation
const validateWrkgrpInput = require('../validation/wrkgrp-validation');
const validateUsrWrkInput = require('../validation/usrwrk-validation');

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validateWrkgrpInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    let wrkgrp = await prawrkgp.findOne({
        where: {
            prwrkcde: req.body.prwrkcde
        }, raw: true
    });
    if (wrkgrp) return returnError(req, 400, { prwrkcde: "RECORDEXISTS" }, res);

    const new_prawrkgp = {
        prwrkcde: req.body.prwrkcde,
        prwrkdsc: req.body.prwrkdsc,
        prwrklds: req.body.prwrklds,
        prcrtusr: req.user.psusrunm
    }

    prawrkgp.create(new_prawrkgp).then(data => {
        let created = data.get({ plain: true });
        common.writeMntLog('prawrkgp', null, null, created.prwrkcde, 'A', req.user.psusrunm,"Workgroup",created.prwrkcde);
        return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    }).catch(err => {
        console.log(err);
        if (err.code == "ER_DUP_ENTRY") return returnError(req, 400, { prwrkcde: "RECORDEXISTS" }, res);
        else return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.findOne = (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 400, "RECORDIDISREQUIRED", res);
    else {
        prawrkgp.findOne({
            where: {
                prwrkcde: id
            }, raw: true
        }).then(data => {
            if (data) return returnSuccess(200, data, res);
            else return returnError(req, 400, { id: "NORECORDFOUND" }, res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.findOneByCode = (req, res) => {
    const prwrkcde = req.query.prwrkcde;

    prawrkgp.findOne({
        where: {
            prdeptcode: prwrkcde
        }, raw: true
    }).then(data => {
        if (data) return returnSuccess(200, data, res);
        else return returnError(req, 400, { prwrkcde: "WRKGRPNOTFOUND" }, res);
    }).catch(err => {
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (req.query.search) {
        option = {
            [Op.or]: [
                { prwrkcde: { [Op.like]: req.query.search + '%' } },
                { prwrkdsc: req.query.search },
                { prwrkdsc: { [Op.like]: req.query.search + '%' } },
                { prwrkdsc: req.query.search },
            ]
        }
        // from = 0;
    } else {
        option = {
            prwrkcde: { [Op.like]: '%%' },
            prwrkdsc: { [Op.like]: '%%' },
        }
    }

    const { count, rows } = await prawrkgp.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        raw: true,
        attributes: [['prwrkcde', 'id'], 'prwrkcde', 'prwrkdsc', 'prwrklds']
    });

    if (count > 0) return returnSuccess(200, { total: count, data: rows, extra: { file: 'prawrkgp', key: ['prwrkcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.update = async (req, res) => {
    const id = req.body.id;
    let option = req.body;
    option.prmntusr = req.user.psusrunm;

    //Validation
    const { errors, isValid } = validateWrkgrpInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await prawrkgp.findOne({
        where: {
            prwrkcde: id
        }, raw: true, attributes: { exclude: ['prmntusr', 'updatedAt', 'createdAt'] }
    }).then(wrkgrp => {
        if (wrkgrp) {
            option.id = wrkgrp.id;
            option.prwrkcde = wrkgrp.prwrkcde;
            prawrkgp.update(option,
                {
                    where: {
                        id: wrkgrp.id
                    }
                }).then(async () => {
                    common.writeMntLog('prawrkgp', wrkgrp, await prawrkgp.findByPk(wrkgrp.id, { raw: true }), wrkgrp.prwrkcde, 'C', req.user.psusrunm,"Workgroup",wrkgrp.prwrkcde);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else {
            return returnError(req, 400, { id: "NORECORDFOUND" }, res);
        }
    });
}

exports.delete = (req, res) => {
    const id = req.body.id;
    // Validation
    if (!id) return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);

    prawrkgp.findOne({
        where: {
            prwrkcde: id
        }, raw: true
    }).then(wrkgrp => {
        if (wrkgrp) {
            prawrkgp.destroy({
                where: { id: wrkgrp.id }
            }).then(async () => {
                let wrkusers = await prwrkusr.findAll({
                    where: {
                        prwrkcde: wrkgrp.prwrkcde
                    }, raw: true
                });
                if (wrkusers) {
                    for (var i = 0; i < wrkusers.length; i++) {
                        await prwrkusr.destroy({
                            where: {
                                id: wrkusers[i].id
                            }
                        }).then(() => {
                            common.writeMntLog('prwrkusr', null, null,wrkusers[i].prwrkcde +"-"+wrkusers[i].prwrkusr, 'D', req.user.psusrunm,"Workgroup User", wrkusers[i].prwrkcde +"-"+wrkusers[i].prwrkusr);
                        });
                    }
                }
                common.writeMntLog('prawrkgp', null, null, wrkgrp.prwrkcde, 'D', req.user.psusrunm,"Workgroup",wrkgrp.prwrkcde);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            })
        } else return returnError(req, 400, { id: 'NORECORDFOUND' }, res);
    })
}

exports.wrkuser_list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);
    if (!req.query.prwrkcde && _.isEmpty(req.query.prwrkcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let option = {};
    // if (req.query.prwrkusr) {
    //     option = {
    //         prwrkcde: req.query.prwrkcde,
    //         [Op.or]: [
    //             { prwrkusr: { [Op.like]: '%' + req.query.prwrkusr + '%' } },
    //             { prwrkusr: req.query.prwrkusr }
    //         ],
    //         prwrkgrp: ""
    //     }
    //     // from = 0;
    // } else {
    //     option = {
    //         prwrkcde: req.query.prwrkcde,
    //         prwrkgrp: ""
    //     }
    // }


    // option.prwrkgrp = "";
    // const { count, rows } = await prwrkusr.findAndCountAll({
    //     limit: parseInt(limit),
    //     offset: from,
    //     where: option,
    //     raw: true,
    //     attributes: ['id', 'prwrkusr', 'prwrkcde', 'prspvind']
    // });

    let SQL_count = "SELECT COUNT(*) as counter from prwrkusr;";
    let SQL_search = "SELECT id, prwrkusr, prwrkcde, prspvind from prwrkusr ";

    let options = "WHERE prwrkcde='" + req.query.prwrkcde + "' AND prwrkgrp = ''";
    if (req.query.prwrkusr) {
        options += " AND prwrkusr IN ( SELECT psusrunm FROM psusrprf WHERE psusrnam LIKE '%" + req.query.prwrkusr + "%' OR psusrnam ='" + req.query.prwrkusr + "')";
    }
    SQL_search += options;
    // Pagination
    let limit_offset = from != 0 ? "LIMIT " + from + ", " + limit : "LIMIT " + limit;
    SQL_search += " order by id asc";
    SQL_search += " " + limit_offset + ";";

    let count = await sequelize.query(SQL_count, { type: sequelize.QueryTypes.SELECT });
    count = count[0].counter;
    const rows = await sequelize.query(SQL_search, { type: sequelize.QueryTypes.SELECT });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        let user = await psusrprf.findOne({
            where: {
                psusrunm: obj.prwrkusr
            }, raw: true
        });
        if (user) obj.psusrunmdsc = user.psusrnam;
        else obj.psusrunmdsc = obj.prwrkusr;

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'prwrkusr', key: ['prwrkcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.link_user = async (req, res) => {
    //Validation
    const { errors, isValid } = validateUsrWrkInput(req.body, 'A', 'U');
    if (!isValid) return returnError(req, 400, errors, res);

    let user = await psusrprf.findOne({
        where: {
            psusrunm: req.body.prwrkusr
        }, raw: true
    });
    if (!user) return returnError(req, 400, { prwrkusr: 'USERNOTFOUND', res });

    let workgroup = await prawrkgp.findOne({
        where: {
            prwrkcde: req.body.prwrkcde
        }, raw: true
    });
    if (!workgroup) return returnError(req, 400, { prwrkcde: 'WORKGROUPNOTFOUND', res });

    let wrkusr = await prwrkusr.findOne({
        where: {
            prwrkusr: req.body.prwrkusr,
            prwrkcde: req.body.prwrkcde
        }, raw: true
    });
    if (wrkusr) return returnError(req, 500, 'RECORDEXISTS', res);

    prwrkusr.create({
        prwrkusr: req.body.prwrkusr,
        prwrkcde: req.body.prwrkcde,
        prspvind: req.body.prspvind,
        prcrtusr: req.user.psusrunm
    }).then(data => {
        let created = data.get({ plain: true });
        common.writeMntLog('prwrkusr', null, null, created.prwrkcde +"-"+created.prwrkusr, 'A', req.user.psusrunm, "Workgroup User",created.prwrkcde +"-"+created.prwrkusr);
        return returnSuccessMessage(req, 200, "USERLINKED", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.wrkgrp_list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    if (!req.query.prwrkcde && _.isEmpty(req.query.prwrkcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let option = {};
    if (req.query.prwrkgrp) {
        option = {
            prwrkcde: req.query.prwrkcde,
            prwrkgrp: {
                [Op.ne]: "",
                [Op.or]: [
                    { [Op.like]: '%' + req.query.prwrkgrp + '%' },
                    { [Op.eq]: req.query.prwrkgrp }
                ]
            }
        }
    } else {
        option = {
            prwrkcde: req.query.prwrkcde,
            prwrkgrp: {
                [Op.ne]: ""
            }
        }
    }

    const { count, rows } = await prwrkusr.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        raw: true,
        attributes: ['id', 'prwrkgrp', 'prwrkcde']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        let group = await common.retrieveSpecificGenCodes('PRDGRP', obj.prwrkgrp);
        if (group && !_.isEmpty(group.prgedesc)) obj.prwrkgrpdsc = group.prgedesc;
        else obj.prwrkgrpdsc = obj.prwrkgrp;

        newRows.push(obj);
    }
    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'prwrkusr', key: ['prwrkcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.link_usergroup = async (req, res) => {
    //Validation
    const { errors, isValid } = validateUsrWrkInput(req.body, 'A', 'G');
    if (!isValid) return returnError(req, 400, errors, res);

    let grp = await common.retrieveSpecificGenCodes('PRDGRP', req.body.prwrkgrp);
    if (!grp || _.isEmpty(grp.prgedesc)) return returnError(req, 400, { prwrkgrp: "INVALIDDATAVALUE" }, res);

    let workgroup = await prawrkgp.findOne({
        where: {
            prwrkcde: req.body.prwrkcde
        }, raw: true
    });
    if (!workgroup) return returnError(req, 400, { prwrkcde: 'WORKGROUPNOTFOUND' }, res);

    let wrkusr = await prwrkusr.findOne({
        where: {
            prwrkgrp: req.body.prwrkgrp,
            prwrkcde: req.body.prwrkcde
        }, raw: true
    });
    if (wrkusr) return returnError(req, 500, 'RECORDEXISTS', res);

    prwrkusr.create({
        prwrkgrp: req.body.prwrkgrp,
        prwrkcde: req.body.prwrkcde,
        prcrtusr: req.user.psusrunm
    }).then(data => {
        let created = data.get({ plain: true });
        common.writeMntLog('prawrkgp', null, created.prwrkgrp, created.prwrkcde, 'AS', req.user.psusrunm, "Usergroup");
        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.unlink_user = (req, res) => {
    const id = req.body.id;
    // Validation
    if (!id) return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);

    prwrkusr.findByPk(id, { raw: true }).then(wrkusr => {
        if (wrkusr) {
            prwrkusr.destroy({
                where: { id: id }
            }).then(() => {
                common.writeMntLog('prwrkusr', null,null, 'D',wrkusr.prwrkcde +"-"+wrkusr.prwrkusr, req.user.psusrunm,"Workgroup User",wrkusr.prwrkcde +"-"+wrkusr.prwrkusr);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            })
        } else return returnError(req, 500, "NORECORDFOUND", res);
    })
}

exports.set_super = async (req, res) => {
    // Validation
    const { errors, isValid } = validateUsrwrkInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    prwrkusr.findByPk(req.body.id, { raw: true }).then(wrkusr => {
        if (wrkusr) {
            prwrkusr.update({
                prspvind: req.body.prspvind,
                prmntusr: req.user.psusrunm
            },
                {
                    where: {
                        id: wrkusr.id
                    }
                }).then(async () => {
                    common.writeMntLog('prwrkusr', wrkusr, await wrkusr.findByPk(wrkusr.id, { raw: true }), wrkusr.prwrkcde +"-"+wrkusr.prwrkusr , 'C', req.user.psusrunm,"Workgroup User",wrkusr.prwrkcde +"-"+wrkusr.prwrkusr);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 400, { id: 'WRKUSRNOTFOUND', res });
    })
}