(function () {
    'use strict';

    var form = document.getElementById('qc-contact-form');
    var status = document.getElementById('qc-contact-status');
    if (!form || !status) return;
    var fields = ['name', 'email', 'message'].map(function (name) {
        return form.elements.namedItem(name);
    });

    fields.forEach(function (field) {
        field.addEventListener('input', function () {
            field.setCustomValidity('');
            status.textContent = '';
        });
    });

    form.addEventListener('reset', function () {
        fields.forEach(function (field) { field.setCustomValidity(''); });
        status.textContent = '';
    });

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        fields.forEach(function (field) {
            field.setCustomValidity(field.value.trim() ? '' : 'Please fill in this field.');
        });
        if (!form.reportValidity()) return;

        var body = [
            'Name: ' + fields[0].value.trim(),
            'Email: ' + fields[1].value.trim(),
            '',
            'Message:',
            fields[2].value.trim().replace(/\r?\n/g, '\r\n')
        ].join('\r\n');

        var url = 'mailto:changhyup@kangwon.ac.kr'
            + '?subject=' + encodeURIComponent('QC ltd. inquiry')
            + '&body=' + encodeURIComponent(body);
        status.textContent = '이메일 앱에서 메일 초안을 확인하고 발송해 주세요. 아직 전송된 것은 아닙니다.';
        window.location.href = url;
    });
}());
