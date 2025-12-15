(function() {
    // Evita que o script seja executado várias vezes se o bookmarklet for clicado de novo.
    if (document.getElementById('fortigate-bookmarklet-modal')) {
        return;
    }

    // 1. LÓGICA PARA OBTER E VALIDAR O IP
    // =======================================

    function getSelectedIP() {
        return window.getSelection().toString().trim();
    }

    function isValidIP(ip) {
        const ipRegex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        return ipRegex.test(ip);
    }
    
    function isValidPort(port) {
        const portNumber = parseInt(port, 10);
        return !isNaN(portNumber) && portNumber > 0 && portNumber <= 65535;
    }

    const selectedIP = getSelectedIP();

    if (!isValidIP(selectedIP)) {
        alert("Texto selecionado não é um endereço IP válido.\nPor favor, selecione um IP (ex: 192.168.1.1) e tente novamente.");
        return;
    }


    // 2. DEFINIÇÃO DO HTML E CSS DO MODAL
    // ===================================

    const modalHTML = `
        <div id="fortigate-bookmarklet-modal">
            <div id="modal-backdrop"></div>
            <div id="modal-content">
                <h2>Acesso Rápido Fortigate</h2>
                <button id="modal-close-btn">&times;</button>
                
                <div class="form-group">
                    <label for="ip-input">Endereço IP</label>
                    <input type="text" id="ip-input" value="${selectedIP}">
                </div>
                
                <div class="form-group">
                    <label for="port-select">Porta</label>
                    <div class="port-group">
                        <select id="port-select">
                            <option value="8444">8444 (Padrão)</option>
                            <option value="8443">8443</option>
                            <option value="40443">40443</option>
                            <option value="4443">4443</option>
                            <option value="444">444</option>
                            <option value="10443">10443</option>
                        </select>
                        <input type="text" id="custom-port-input" placeholder="Outra">
                    </div>
                </div>

                <div id="modal-actions">
                    <button id="copy-btn">Copiar Link</button>
                    <button id="go-btn">Acessar</button>
                </div>
            </div>
        </div>
    `;

    const modalCSS = `
        #fortigate-bookmarklet-modal {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            font-size: 16px;
        }
        #modal-backdrop {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.5);
            z-index: 9998;
        }
        #modal-content {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #f0f0f0;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 9999;
            width: 320px;
        }
        #modal-content h2 {
            margin-top: 0;
            margin-bottom: 20px;
            font-size: 1.2em;
            color: #333;
        }
        #modal-close-btn {
            position: absolute;
            top: 10px;
            right: 10px;
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #888;
        }
        .form-group {
            margin-bottom: 15px;
        }
        .form-group label {
            display: block;
            margin-bottom: 5px;
            font-weight: 600;
            color: #555;
        }
        .port-group {
            display: flex;
            gap: 10px;
        }
        #ip-input, #port-select, #custom-port-input {
            width: 100%;
            padding: 8px;
            border: 1px solid #ccc;
            border-radius: 4px;
        }
        #port-select {
            flex-grow: 1;
        }
        #custom-port-input {
            width: 80px;
        }
        #modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 20px;
        }
        #modal-actions button {
            padding: 10px 15px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: 600;
        }
        #copy-btn {
            background-color: #e0e0e0;
            color: #333;
        }
        #go-btn {
            background-color: #007bff;
            color: white;
        }
    `;

    // 3. INJEÇÃO DO MODAL E CSS NA PÁGINA
    // ======================================
    
    const styleSheet = document.createElement("style");
    styleSheet.innerText = modalCSS;
    document.head.appendChild(styleSheet);

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    
    // 4. LÓGICA DOS EVENTOS
    // ========================

    const ipInput = document.getElementById('ip-input');
    const portSelect = document.getElementById('port-select');
    const customPortInput = document.getElementById('custom-port-input');
    const modal = document.getElementById('fortigate-bookmarklet-modal');

    function closeModal() {
        modal.remove();
        styleSheet.remove();
    }
    
    function getCurrentPort() {
        // Prioriza a porta customizada se for um número válido.
        if (isValidPort(customPortInput.value)) {
            return customPortInput.value;
        }
        return portSelect.value;
    }
    
    // Custom port anula o select
    customPortInput.addEventListener('input', () => {
        if(customPortInput.value) {
            portSelect.disabled = true;
            portSelect.style.opacity = '0.5';
        } else {
            portSelect.disabled = false;
            portSelect.style.opacity = '1';
        }
    });

    // Botão de fechar
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', closeModal);

    // Botão de Copiar
    document.getElementById('copy-btn').addEventListener('click', () => {
        const ip = ipInput.value;
        const port = getCurrentPort();
        if (!isValidIP(ip)) {
            alert('O IP inserido não é válido.');
            return;
        }
        const link = `${ip}:${port}`;
        navigator.clipboard.writeText(link).then(() => {
            alert(`Link copiado: ${link}`);
        }).catch(err => {
            alert('Falha ao copiar o link.');
            console.error('Clipboard error:', err);
        });
    });

    // Botão de Acessar
    document.getElementById('go-btn').addEventListener('click', () => {
        const ip = ipInput.value;
        const port = getCurrentPort();
        
        if (!isValidIP(ip)) {
            alert('O IP inserido não é válido.');
            return;
        }
        if (!isValidPort(port)) {
            alert('A porta inserida não é válida.');
            return;
        }

        const url = `https://${ip}:${port}`;
        window.open(url, '_blank');
        closeModal();
    });

})();
