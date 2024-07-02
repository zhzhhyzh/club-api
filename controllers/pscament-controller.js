// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const pscampgn = db.pscampgn;
const pscament = db.pscament;
const psenthis = db.psenthis;
const psmbrprf = db.psmbrprf;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");
const { QueryTypes } = require('sequelize');

// Input Validation
const validateEntitlementParInput = require('../validation/pscament-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (!req.query.pscamcde && _.isEmpty(req.query.pscamcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else option.pscamcde = req.query.pscamcde;

    if (req.query.search && !_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { psentdsc: { [Op.eq]: req.query.search } },
                { psentdsc: { [Op.like]: '%' + req.query.search + '%' } },
                { psentpgm: { [Op.eq]: req.query.search } },
                { psentpgm: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (!_.isEmpty(req.query.psentsqn)) {
        option.psentsqn = req.query.psentsqn;
    }

    if (!_.isEmpty(req.query.psentsts)) {
        option.psentsts = req.query.psentsts;
    }

    if (!_.isEmpty(req.query.psenttyp)) {
        option.psenttyp = req.query.psenttyp;
    }

    if (!_.isEmpty(req.query.psentter)) {
        option.psentter = req.query.psentter;
    }

    const { count, rows } = await pscament.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['psentsqn', 'ASC']],
        raw: true,
        attributes: ['id', 'pscamcde', 'psentpgm', 'psentsqn', 'psentdsc', 'psentsts', 'psenttyp', 'psentter']
    }).catch(err => {
        console.log(err);
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psenttyp)) {
            let enttyp = await common.retrieveSpecificGenCodes(req, 'ENTTYPE', obj.psenttyp);
            obj.psenttypdsc = enttyp.prgedesc ? enttyp.prgedesc : '';
        }

        if (!_.isEmpty(obj.psentsts)) {
            let entsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psentsts);
            obj.psentstsdsc = entsts.prgedesc ? entsts.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscamcde)) {
            let camcde = await pscampgn.findOne({ where: { pscamcde: obj.pscamcde }, attributes: ['pscamdsc'] });
            obj.pscamcdedsc = camcde.pscamdsc ? camcde.pscamdsc : '';
        }

        // if (!_.isEmpty(obj.psentter)) {
        //     let entsts = await common.retrieveSpecificGenCodes(req,'YESORNO', obj.psentter);
        //     obj.psentstsdsc = entsts.prgedesc ? entsts.prgedesc : '';
        // }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pscament', key: ['pscamcde', 'psentpgm'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        pscament.findOne({
            where: {
                id: req.query.id
            }
            , raw: true
        }).then(async cament => {
            if (cament) {
                if (!_.isEmpty(cament.psenttyp)) {
                    let enttyp = await common.retrieveSpecificGenCodes(req, 'ENTTYPE', cament.psenttyp);
                    cament.psenttypdsc = enttyp.prgedesc ? enttyp.prgedesc : '';
                }

                if (!_.isEmpty(cament.psentsts)) {
                    let entsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', cament.psentsts);
                    cament.psentstsdsc = entsts.prgedesc ? entsts.prgedesc : '';
                }

                if (!_.isEmpty(cament.pscamcde)) {
                    let camcde = await pscampgn.findOne({ where: { pscamcde: cament.pscamcde }, attributes: ['pscamdsc'] });
                    cament.pscamcdedsc = camcde.pscamdsc ? camcde.pscamdsc : '';
                }

                // if (!_.isEmpty(obj.psentter)) {
                //     let entsts = await common.retrieveSpecificGenCodes(req,'YESORNO', obj.psentter);
                //     obj.psentstsdsc = entsts.prgedesc ? entsts.prgedesc : '';
                // }

                if (!_.isEmpty(cament.psentmlr)) {
                    let entmlr = await common.retrieveSpecificGenCodes(req, 'YESORNO', cament.psentmlr);
                    cament.psentmlrdsc = entmlr.prgedesc ? entmlr.prgedesc : '';
                }

                if (!_.isEmpty(cament.psentexv)) {
                    let entexv = await common.retrieveSpecificGenCodes(req, 'YESORNO', cament.psentexv);
                    cament.psentexvdsc = entexv.prgedesc ? entexv.prgedesc : '';
                }

                return returnSuccess(200, cament, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = (req, res) => {
    if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);

    // //Validation
    const { errors, isValid } = validateEntitlementParInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    pscampgn.findOne({
        where: {
            pscamcde: req.body.pscamcde
        }, raw: true
    }).then(async data => {
        if (!data) return returnError(req, 400, { pscamcde: "INVALIDDATAVALUE" }, res);
        // if (data) return returnError(req, 400, { psentpgm: "RECORDEXISTS" }, res);

        // Validate Code
        let enttyp = await common.retrieveSpecificGenCodes(req, 'ENTTYPE', req.body.psenttyp);
        if (!enttyp || _.isEmpty(enttyp.prgedesc)) return returnError(req, 400, { psenttyp: "INVALIDDATAVALUE" }, res);

        let entmlr = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psentmlr);
        if (!entmlr || _.isEmpty(entmlr.prgedesc)) return returnError(req, 400, { psentmlr: "INVALIDDATAVALUE" }, res);

        let entexv = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psentexv);
        if (!entexv || _.isEmpty(entexv.prgedesc)) return returnError(req, 400, { psentexv: "INVALIDDATAVALUE" }, res);

        let camcde = await pscampgn.findOne({ where: { pscamcde: req.body.pscamcde }, attributes: ['pscamdsc'] });
        if (!camcde) return returnError(req, 400, { pscamcde: "INVALIDDATAVALUE" }, res);

        let cament = await pscament.findAll({
            where: {
                pscamcde: req.body.pscamcde
            }, raw: true, attributes: ['psentsqn'], order: [['psentsqn', 'desc']]
        });

        let new_sqn = 1;
        if (cament.length > 0)
            new_sqn = parseInt(cament[0].psentsqn) + 1;


        const new_cament = {
            pscamcde: req.body.pscamcde,
            psentsqn: new_sqn,
            psentdsc: req.body.psentdsc,
            psentlds: req.body.psentlds,
            psenttyp: req.body.psenttyp,
            psentval: req.body.psentval,
            psentmin: req.body.psentmin,
            psentter: req.body.psentter,
            psentrpt: req.body.psentrpt,
            psentmlr: req.body.psentmlr,
            psentexv: req.body.psentexv,
            psentrs1: req.body.psentrs1,
            psentrs2: req.body.psentrs2,
            psentrs3: req.body.psentrs3,
            psentrs4: req.body.psentrs4,
            psentrs5: req.body.psentrs5,
            psentpgm: req.body.psentpgm,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
        }

        pscament.create(new_cament).then(data => {
            let created = data.get({ plain: true });
            common.writeMntLog('pscament', null, null, created.pscamcde + '-' + created.psentpgm, 'A', req.user.psusrunm);
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.update = async (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    // //Validation
    const { errors, isValid } = validateEntitlementParInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await pscament.findOne({
        where: {
            id: req.body.id
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async cament => {
        if (cament) {
            let enttyp = await common.retrieveSpecificGenCodes(req, 'ENTTYPE', req.body.psenttyp);
            if (!enttyp || _.isEmpty(enttyp.prgedesc)) return returnError(req, 400, { psenttyp: "INVALIDDATAVALUE" }, res);

            let entmlr = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psentmlr);
            if (!entmlr || _.isEmpty(entmlr.prgedesc)) return returnError(req, 400, { psentmlr: "INVALIDDATAVALUE" }, res);

            let entexv = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psentexv);
            if (!entexv || _.isEmpty(entexv.prgedesc)) return returnError(req, 400, { psentexv: "INVALIDDATAVALUE" }, res);

            const new_cament = {
                psentdsc: req.body.psentdsc,
                psentlds: req.body.psentlds,
                psentsts: req.body.psentsts,
                psenttyp: req.body.psenttyp,
                psentval: req.body.psentval,
                psentmin: req.body.psentmin,
                psentter: req.body.psentter,
                psentrpt: req.body.psentrpt,
                psentmlr: req.body.psentmlr,
                psentexv: req.body.psentexv,
                psentrs1: req.body.psentrs1,
                psentrs2: req.body.psentrs2,
                psentrs3: req.body.psentrs3,
                psentrs4: req.body.psentrs4,
                psentrs5: req.body.psentrs5,
                psentpgm: req.body.psentpgm,
                mntuser: req.user.psusrunm
            }

            pscament.update(new_cament,
                {
                    where: {
                        id: cament.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('pscament', cament, await pscament.findByPk(cament.id, { raw: true }), cament.pscamcde + '-' + cament.psentpgm, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.delete = (req, res) => {
    if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    pscament.findOne({
        where: {
            id: req.body.id
        }
        , raw: true
    }).then(cament => {
        if (cament) {
            pscament.destroy({
                where: { id: cament.id }
            }).then(() => {
                common.writeMntLog('pscament', null, null, cament.pscamcde + '-' + cament.psentpgm, 'D', req.user.psusrunm);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.update_sequence = async (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.body.position || _.isEmpty('' + req.body.position)) return returnError(req, 500, { position: "POSITIONISREQUIRED" }, res);

    let current = await pscament.findOne({
        where: {
            id: req.body.id
        }, raw: true
    });
    if (current) {
        let all_records = await pscament.findAll({
            where: {
                psentsqn: {
                    [Op.lte]: req.body.position
                },
                id: {
                    [Op.ne]: req.body.id
                }
            }, raw: true, attributes: ['id']
        });

        const t = await connection.sequelize.transaction();

        await pscament.update({
            psentsqn: position
        }, {
            where: {
                id: req.body.id
            }, transaction: t
        }).then(async () => {
            let error = false;
            let current = position + 1;
            for (var i = 0; i < all_records.length; i++) {
                await pscament.update({
                    psentsqn: current
                }, {
                    where: {
                        id: all_records[i].id
                    }, transaction: t
                }).catch(err => {
                    console.log("Resequence Item : " + (i + 1) + " Error", err);
                    error = true;
                });
                if (error) break;
                else current++;
            }

            if (error) {
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }
        }).catch(async err => {
            console.log("Resequence Error", err);
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }


}

exports.list_history = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    let option2 = {};
    if (!req.query.pscamcde && _.isEmpty(req.query.pscamcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        option.pscamcde = req.query.pscamcde;
        option2.pscamcde = req.query.pscamcde;
    }

    // if (req.query.search && !_.isEmpty(req.query.search)) {
    //     option = {
    //         [Op.or]: [
    //             { psentrmk: { [Op.eq]: req.query.search } },
    //             { psentrmk: { [Op.like]: '%' + req.query.search + '%' } },
    //         ]
    //     }
    // }

    if (req.query.psentpgm && req.query.psentpgm != "") {
        option.psentpgm = req.query.psentpgm
        option2.psentpgm = req.query.psentpgm
    } else {
        option.psentpgm = ''
    }
    if (req.query.psmbruid && req.query.psmbruid != "") {
        option.psmbruid = req.query.psmbruid
        option2.psmbruid = req.query.psmbruid
    } else {
        option.psmbruid = ''
    }
    if (req.query.psentsts && req.query.psentsts != "") {
        option.psentsts = req.query.psentsts
        option2.psentsts = req.query.psentsts
    } else {
        option.psentsts = ''
    }
    if (req.query.fromDate && req.query.fromDate != "") {
        let date = new Date(req.query.fromDate)
        date.setHours(0, 0, 0, 0)
        option.fromDate = date.getFullYear() + "-" + (date.getMonth() + 1) + '-' + date.getDate() + ' ' + date.getHours() + ':' + date.getMinutes() + ':' + date.getSeconds()

        if (req.query.toDate && !_.isNaN(new Date(req.query.toDate).getTime())) {
            let date2 = new Date(req.query.toDate);
            date2.setHours(23, 59, 59, 999);

            option2.createdAt = {
                [Op.and]: [
                    { [Op.gte]: date },
                    { [Op.lte]: date2 }
                ]
            }
        }
    } else {
        option.fromDate = ''
        if (req.query.toDate && !_.isNaN(new Date(req.query.toDate).getTime())) {
            let date = new Date(req.query.toDate);
            date.setHours(23, 59, 59, 999);
            option2.createdAt = {
                [Op.lte]: date
            }
        }
    }
    if (req.query.toDate && req.query.toDate != "") {
        let date = new Date(req.query.toDate)
        date.setHours(23, 59, 59, 999)
        option.toDate = date.getFullYear() + "-" + (date.getMonth() + 1) + '-' + date.getDate() + ' ' + date.getHours() + ':' + date.getMinutes() + ':' + date.getSeconds()
    } else {
        option.toDate = ''
    }

    let rows = []
    let count = await psenthis.count({
        where: option2
    });

    if (req.query.toDate && req.query.toDate != "" && req.query.fromDate && req.query.fromDate != "") {
        rows = await db.sequelize.query(
            "SELECT psenthis.*,psmbrprf.psmbrnam,pscament.psentpgm FROM `psenthis` JOIN psmbrprf ON psenthis.psmbruid=psmbrprf.psmbruid JOIN pscament ON (psenthis.pscamcde = pscament.pscamcde AND psenthis.psentsqn = pscament.psentsqn) WHERE (pscament.psentpgm LIKE '%" + option.psentpgm + "%' OR psenthis.psentsqn LIKE '%" + option.psentpgm + "%') AND (psenthis.psmbruid LIKE '%" + option.psmbruid + "%' OR psmbrprf.psmbrnam LIKE '%" + option.psmbruid + "%') AND (psenthis.psentsts LIKE '%" + option.psentsts + "%') AND (psenthis.createdAt <='" + option.toDate + "') AND (psenthis.createdAt>='" + option.fromDate + "') AND psenthis.pscamcde = '" + option.pscamcde + "' ORDER BY psenthis.createdAt DESC, psenthis.id ASC LIMIT " + parseInt(limit) + " OFFSET " + from,
            { type: QueryTypes.SELECT }).catch(err => {
                console.log(err);
            });
    } else if (req.query.toDate && req.query.toDate != '') {
        rows = await db.sequelize.query(
            "SELECT psenthis.*,psmbrprf.psmbrnam,pscament.psentpgm FROM `psenthis` JOIN psmbrprf ON psenthis.psmbruid=psmbrprf.psmbruid JOIN pscament ON (psenthis.pscamcde = pscament.pscamcde AND psenthis.psentsqn = pscament.psentsqn) WHERE (pscament.psentpgm LIKE '%" + option.psentpgm + "%' OR psenthis.psentsqn LIKE '%" + option.psentpgm + "%') AND (psenthis.psmbruid LIKE '%" + option.psmbruid + "%' OR psmbrprf.psmbrnam LIKE '%" + option.psmbruid + "%') AND (psenthis.psentsts LIKE '%" + option.psentsts + "%') AND (psenthis.createdAt<='" + option.toDate + "') AND psenthis.pscamcde = '" + option.pscamcde + "' ORDER BY psenthis.createdAt DESC, psenthis.id ASC LIMIT " + parseInt(limit) + " OFFSET " + from,
            { type: QueryTypes.SELECT }).catch(err => {
                console.log(err);
            });
    } else if (req.query.fromDate && req.query.fromDate != '') {
        rows = await db.sequelize.query(
            "SELECT psenthis.*,psmbrprf.psmbrnam,pscament.psentpgm FROM `psenthis` JOIN psmbrprf ON psenthis.psmbruid=psmbrprf.psmbruid JOIN pscament ON (psenthis.pscamcde = pscament.pscamcde AND psenthis.psentsqn = pscament.psentsqn) WHERE (pscament.psentpgm LIKE '%" + option.psentpgm + "%' OR psenthis.psentsqn LIKE '%" + option.psentpgm + "%') AND (psenthis.psmbruid LIKE '%" + option.psmbruid + "%' OR psmbrprf.psmbrnam LIKE '%" + option.psmbruid + "%') AND (psenthis.psentsts LIKE '%" + option.psentsts + "%') AND (psenthis.createdAt>='" + option.fromDate + "') AND psenthis.pscamcde = '" + option.pscamcde + "' ORDER BY psenthis.createdAt DESC, psenthis.id ASC LIMIT " + parseInt(limit) + " OFFSET " + from,
            { type: QueryTypes.SELECT }).catch(err => {
                console.log(err);
            });
    } else {
        rows = await db.sequelize.query(
            "SELECT psenthis.*,psmbrprf.psmbrnam,pscament.psentpgm FROM `psenthis` JOIN psmbrprf ON psenthis.psmbruid=psmbrprf.psmbruid JOIN pscament ON (psenthis.pscamcde = pscament.pscamcde AND psenthis.psentsqn = pscament.psentsqn) WHERE (pscament.psentpgm LIKE '%" + option.psentpgm + "%' OR psenthis.psentsqn LIKE '%" + option.psentpgm + "%') AND (psenthis.psmbruid LIKE '%" + option.psmbruid + "%' OR psmbrprf.psmbrnam LIKE '%" + option.psmbruid + "%') AND (psenthis.psentsts LIKE '%" + option.psentsts + "%') AND psenthis.pscamcde = '" + option.pscamcde + "' ORDER BY psenthis.createdAt DESC, psenthis.id ASC LIMIT " + parseInt(limit) + " OFFSET " + from,
            { type: QueryTypes.SELECT }).catch(err => {
                console.log(err);
            });
    }


    // const { count, rows } = await psenthis.findAndCountAll({
    //     limit: parseInt(limit),
    //     offset: from,
    //     where: option,
    //     order: [['psentsqn', 'ASC']],
    //     raw: true,
    //     attributes: ['id', 'psmbruid','pscamcde', 'psentsqn', 'psentrmk', 'psentsts', 'psenttyp', 'psentval','psentref','createdAt']
    // })


    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psenttyp)) {
            let enttyp = await common.retrieveSpecificGenCodes(req, 'ENTTYPE', obj.psenttyp);
            obj.psenttypdsc = enttyp.prgedesc ? enttyp.prgedesc : '';
        }

        if (!_.isEmpty(obj.psentsts)) {
            let entsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psentsts);
            obj.psentstsdsc = entsts.prgedesc ? entsts.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscamcde)) {
            let camcde = await pscampgn.findOne({ where: { pscamcde: obj.pscamcde }, attributes: ['pscamdsc'] });
            if (camcde) {
                obj.pscamcdedsc = camcde.pscamdsc ? camcde.pscamdsc : '';
            }
        }

        if (!_.isEmpty(obj.pscamcde) && !_.isEmpty(String(obj.psentsqn))) {
            let cament = await pscament.findOne({ where: { pscamcde: obj.pscamcde, psentsqn: obj.psentsqn }, attributes: ['psentpgm'] });
            if (cament) {
                obj.psentpgm = cament.psentpgm ? cament.psentpgm : '';
            }
        }

        if (!_.isEmpty(obj.psmbruid)) {
            let mbr = await psmbrprf.findOne({ where: { psmbruid: obj.psmbruid }, attributes: ['psmbrnam'] });
            if (mbr) {
                obj.psmbrnam = mbr.psmbrnam ? mbr.psmbrnam : '';
            }
        }

        // if (!_.isEmpty(obj.psentter)) {
        //     let entsts = await common.retrieveSpecificGenCodes(req,'YESORNO', obj.psentter);
        //     obj.psentstsdsc = entsts.prgedesc ? entsts.prgedesc : '';
        // }

        newRows.push(obj);
    }

    if (newRows.length > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pscament', key: ['pscamcde', 'psentpgm'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}