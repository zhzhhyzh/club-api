// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const prrpttmp = db.prrpttmp;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePrrpttmpInput = require('../validation/prrpttmp-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    // if (_.isEmpty(req.query.prrptcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    // let option = {
    //     prrptcde: req.query.prrptcde
    // };
    let option={}
    if (req.query.search && !_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { prrptcde: { [Op.eq]: req.query.search } },
                { prrptcde: { [Op.like]: '%' + req.query.search + '%' } },
                { prrptscd: { [Op.like]: '%' + req.query.search + '%' } },
                { prrptscd: { [Op.like]: '%' + req.query.search + '%' } },
            ]
        }
    }

    const { count, rows } = await prrpttmp.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['prrptcde','id'], 'prrptcde','prrptscd', 'prrpttyp', 'prrptttl', 'prrptsts']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        // let rpttmp = await prrpttmp.findOne({
        //     where: {
        //         prrptcde: obj.prrptcde
        //     }, raw: true
        // });

        if (!_.isEmpty(obj.prrptsts)) {
            let status = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.prrptsts);
            obj.prrptstsdsc = status.prgedesc ? status.prgedesc : '';
        }
        if (!_.isEmpty(obj.prrpttyp)) {
            let rpttyp = await common.retrieveSpecificGenCodes(req, 'RPTTYPE', obj.prrpttyp);
            obj.prrpttypdsc = rpttyp.prgedesc ? rpttyp.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'prrpttmp', key: ['prrptcde', 'prrptscd'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    prrpttmp.findOne({
        where: {
            prrptcde: req.query.id,
        }
        , raw: true, attributes: ['prrptcde', 'prrptscd', 'prrpttyp', 'prrpttyp', 'prrptttl','updatedAt']
    }).then(async rpttmp => {
        if (rpttmp) {
            if (!_.isEmpty(rpttmp.prrpttyp)) {
                let rpttyp = await common.retrieveSpecificGenCodes(req, 'RPTTYPE', rpttmp.prrpttyp);
                rpttmp.prrpttypdsc = rpttyp.prgedesc ? rpttyp.prgedesc : '';
            }
            if (!_.isEmpty(rpttmp.prrptsts)) {
                let sts = await common.retrieveSpecificGenCodes(req, 'RPTTYPE', rpttmp.prrptsts);
                rpttmp.prrptstsdsc = sts.prgedesc ? sts.prgedesc : '';
            }
            return returnSuccess(200, rpttmp, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePrrpttmpInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    prrpttmp.findOne({
        where: {
            prrptcde: req.body.prrptcde,
        }, raw: true
    }).then(data => {
        if (data) return returnError(req, 500, "RECORDEXISTS", res);

        const new_prttmp = {
            prrptcde: req.body.prrptcde,
            prrptscd: req.body.prrptscd,
            prrptttl: req.body.prrptttl,
            prrpttyp: req.body.prrpttyp,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm
        }

        prrpttmp.create(new_prttmp).then(data => {
            let created = data.get({ plain: true });
            common.writeMntLog('prrpttmp', null, null, created.prrptcde, 'A', req.user.psusrunm,"Report Template",created.prrptcde);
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
    if (!req.body.prrptcde) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    //Validation
    const { errors, isValid } = validatePrrpttmpInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await prrpttmp.findOne({
        where: {
            prrptcde: req.body.prrptcde,
        }
        , raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(async rpttmp => {
        if (rpttmp) {
            if(isNaN(new Date(req.body.updatedAt))||(new Date(rpttmp.updatedAt).getTime()!==new Date(req.body.updatedAt).getTime())) return returnError(req,500,"RECORDOUTOFSYNC",res)

            let status = await common.retrieveSpecificGenCodes(req, 'RPTTYPE', req.body.prrpttyp);
            if (!status || _.isEmpty(status)) return returnError(req, 400, { prrpttyp: "INVALIDDATAVALUE" }, res);

            const new_prttmp = {
                prrptttl: req.body.prrptttl,
                prrpttyp: req.body.prrpttyp,
                prrptscd: req.body.prrptscd,
                mntuser: req.user.psusrunm
            }

            prrpttmp.update(new_prttmp,
                {
                    where: {
                        id: rpttmp.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('prrpttmp', rpttmp, await prrpttmp.findByPk(rpttmp.id, { raw: true }), rpttmp.prrptcde, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.delete = (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    prrpttmp.findOne({
        where: {
            prrptcde: req.body.id,
        }, raw: true
    }).then(rpttmp => {
        if (rpttmp) {
            prrpttmp.destroy({
                where: { id: rpttmp.id }
            }).then(() => {
                common.writeMntLog('prrpttmp', null, null, rpttmp.prrptcde, 'D', req.user.psusrunm,"Report Template",rpttmp.prrptcde);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else return returnError(req, 400, { prrptcde: "NORECORDFOUND" }, res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}