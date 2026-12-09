#!/usr/bin/env python3
"""Gera o vídeo institucional "Guia do Chefe Imediato - Acompanhamento do TAC".

Saídas (na pasta deste script):
  TAC_Chefe_Imediato_com_voz.mp4   - animação + legendas + locução sintética
  TAC_Chefe_Imediato_sem_voz.mp4   - animação + legendas, sem áudio
  TAC_Chefe_Imediato_legendas.srt  - legendas com marcação de tempo
  Roteiro_de_Locucao_TAC.docx      - roteiro de locução, cena a cena

Requisitos: ffmpeg, Piper (voz pt_BR-faber-medium; RHVoice como reserva), Pillow, python-docx, fonte Inter.
"""
import os, re, subprocess, sys, wave
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "_work")
os.makedirs(WORK, exist_ok=True)

W, H, FPS = 1920, 1080, 30
NAVY = (0, 32, 92)
BLUE = (0, 94, 184)
YELLOW = (255, 199, 44)
GREEN = (0, 133, 77)
RED = (196, 38, 46)
BG = (240, 243, 249)
INK = (28, 38, 58)
GREY = (98, 110, 132)
WHITE = (255, 255, 255)
EMAIL = "diaco.df.coger@rfb.gov.br"
EMAIL_SAY = "diaco, ponto, dê éfe, ponto, coger, arroba, érre éfe bê, ponto, góv, ponto, bê érre"

FD = "/usr/share/fonts/opentype/inter/"
def F(size, w="Regular"):
    return ImageFont.truetype(f"{FD}Inter-{w}.otf", size)

LOGO = Image.open(os.path.join(HERE, "assets", "logo_rfb_corregedoria.webp")).convert("RGBA")
LOGO_WHITE = Image.new("RGBA", LOGO.size, WHITE + (0,))
LOGO_WHITE.putalpha(LOGO.getchannel("A"))

def logo(height, white=False):
    src = LOGO_WHITE if white else LOGO
    return src.resize((round(src.width * height / src.height), height), Image.LANCZOS)

# --------------------------------------------------------------------------
# ROTEIRO
# Cada cena: kind, title, items e beats. Beat = (locução, nº de itens visíveis,
# índice do item em destaque ou None).
# --------------------------------------------------------------------------
SCENES = [
 dict(kind="title", title="Guia do Chefe Imediato",
      sub="Acompanhamento do cumprimento do\nTermo de Ajustamento de Conduta (TAC)",
      foot="Treinamento para chefias imediatas  |  Corregedoria da Receita Federal do Brasil (Coger/RFB)",
      beats=[
  ("Olá. Este vídeo é dirigido a você, chefe imediato, que assinou o Termo de Ajustamento de Conduta, o TAC, de um servidor da sua unidade.", 0, None),
  ("Nos próximos minutos, você vai conhecer o fluxo de assinatura do TAC, o seu papel no acompanhamento das obrigações e a forma de se comunicar com a Corregedoria da Receita Federal, a Coger.", 0, None),
 ]),
 dict(kind="cards", title="O que é o TAC", cols=1, items=[
  dict(head="Resolução consensual", text="Procedimento administrativo para resolver, por consenso, infrações disciplinares de menor potencial ofensivo (art. 61)."),
  dict(head="Menor potencial ofensivo", text="Conduta punível com advertência ou com suspensão de até 30 dias (art. 62)."),
  dict(head="Requisitos do servidor", text="Sem penalidade disciplinar vigente, sem TAC firmado nos últimos 2 anos e com eventual dano ressarcido ou com compromisso de ressarcimento (art. 63)."),
  dict(head="Compromisso assumido", text="O servidor se compromete a ajustar sua conduta e a cumprir as obrigações do Termo, no prazo máximo de 2 anos (arts. 64 e 68)."),
 ], beats=[
  ("O TAC é um procedimento administrativo de resolução consensual de conflitos, previsto na Portaria Normativa número 27, de 2022, da Controladoria-Geral da União.", 1, 0),
  ("Ele se aplica às infrações disciplinares de menor potencial ofensivo, isto é, às condutas puníveis com advertência ou com suspensão de até trinta dias.", 2, 1),
  ("Para celebrar o Termo, o servidor não pode ter penalidade disciplinar vigente, não pode ter firmado outro TAC nos últimos dois anos e deve ter ressarcido, ou se comprometido a ressarcir, eventual dano à Administração.", 3, 2),
  ("Pelo TAC, o servidor se compromete a ajustar a sua conduta e a cumprir as obrigações assumidas, em prazo que não pode ser superior a dois anos.", 4, 3),
 ]),
 dict(kind="cards", title="Obrigações que o Termo pode prever", cols=2, items=[
  dict(head="Reparação do dano", text="Ressarcimento do prejuízo causado."),
  dict(head="Retratação", text="Retratação do interessado."),
  dict(head="Capacitação", text="Participação em cursos sobre deveres e proibições ou sobre a qualidade do serviço."),
  dict(head="Horário de trabalho", text="Acordo de cumprimento de horário e compensação de horas não trabalhadas."),
  dict(head="Metas de desempenho", text="Cumprimento de metas definidas no Termo."),
  dict(head="Controles específicos", text="Sujeição a controles relativos à conduta irregular praticada."),
 ], beats=[
  ("As obrigações devem ser proporcionais e adequadas à conduta praticada. São exemplos: a reparação do dano e a retratação do interessado;", 2, None),
  ("a participação em cursos e o acordo sobre cumprimento de horário e compensação de horas não trabalhadas;", 4, None),
  ("o cumprimento de metas de desempenho e a sujeição a controles específicos. São essas obrigações, descritas no Termo, que você vai acompanhar.", 6, None),
 ]),
 dict(kind="cards", title="O fluxo de assinatura do TAC", cols=3, flow=True, items=[
  dict(head="Proposta", text="Oferecida de ofício pela Coger, sugerida pela comissão ou apresentada pelo próprio servidor (art. 66)."),
  dict(head="Celebração", text="Servidor e Coger firmam o Termo, com obrigações, prazo, modo de cumprimento e forma de fiscalização (arts. 65 e 67)."),
  dict(head="Ciência da chefia", text="Você assina o Termo e declara ciência da responsabilidade de acompanhar o cumprimento."),
  dict(head="Publicação e registro", text="Extrato publicado em boletim interno ou no DOU; registro nos assentamentos funcionais (arts. 69 e 70)."),
  dict(head="Acompanhamento", text="Você recebe cópia do Termo e o Guia do Chefe Imediato e fiscaliza as obrigações (art. 69, § 2º)."),
  dict(head="Encerramento", text="Sua comunicação final informa à Coger se as obrigações foram cumpridas ou não (art. 70)."),
 ], beats=[
  ("Veja como o TAC é assinado. A proposta pode ser oferecida de ofício pela Coger, sugerida pela comissão do processo ou apresentada pelo próprio servidor.", 1, 0),
  ("Atendidos os requisitos, o servidor e a Coger celebram o Termo, que descreve as obrigações, o prazo, o modo de cumprimento e a forma de fiscalização.", 2, 1),
  ("Você, chefe imediato, também assina o Termo, declarando ciência da responsabilidade de acompanhar o cumprimento das obrigações.", 3, 2),
  ("Depois da celebração, o extrato do Termo é publicado e o TAC é registrado nos assentamentos funcionais do servidor.", 4, 3),
  ("Você recebe uma cópia do Termo e o Guia do Chefe Imediato, e passa a fiscalizar o cumprimento das obrigações.", 5, 4),
  ("Ao final do prazo, é a sua comunicação que informa à Coger se as obrigações foram cumpridas ou não.", 6, 5),
 ]),
 dict(kind="cards", title="O que o TAC produz", cols=2, items=[
  dict(head="Termo cumprido", text="Concretiza-se o objeto do TAC: não se instaura processo disciplinar pelos fatos descritos.", color=GREEN, icon="check"),
  dict(head="Termo descumprido", text="A Coger instaura o processo disciplinar, sem prejuízo da apuração do próprio descumprimento.", color=RED, icon="x"),
  dict(head="Prescrição suspensa", text="A celebração suspende a prescrição da punibilidade da infração que deu causa ao TAC (art. 70, § 3º).", span=True, icon="dot"),
  dict(head="Registro funcional", text="A celebração é registrada nos assentamentos funcionais do servidor.", span=True, icon="dot"),
 ], beats=[
  ("O seu acompanhamento é o que garante o resultado do TAC. Se as obrigações forem cumpridas, o processo disciplinar não é instaurado pelos fatos descritos no Termo.", 1, 0),
  ("Se forem descumpridas, a Coger instaura o processo disciplinar, sem prejuízo da apuração do próprio descumprimento.", 2, 1),
  ("Lembre-se ainda: a celebração do TAC suspende a prescrição da punibilidade da infração e é registrada nos assentamentos funcionais do servidor.", 4, None),
 ]),
 dict(kind="cards", title="O que cabe a você, passo a passo (1 de 2)", cols=1, items=[
  dict(head="Ao receber o Termo", text="Leia o Termo e identifique as obrigações, o prazo de cumprimento e a data de início. Guarde uma cópia."),
  dict(head="Na primeira semana", text="Monte o calendário de verificações: em regra, a cada seis meses; em prazos curtos, ao menos no meio e no final do prazo. Preencha a ficha de acompanhamento."),
  dict(head="A cada verificação", text="Confirme com o servidor o cumprimento de cada obrigação. Anote a data, o resultado e como foi comprovado. Arquive as evidências."),
  dict(head="Se o servidor informar um impedimento", text="Por motivo alheio à vontade dele, o servidor deve comunicar de imediato à autoridade que celebrou o Termo. Oriente-o e informe também a Coger."),
 ], beats=[
  ("Agora, o que cabe a você, passo a passo. Ao receber o Termo, leia o documento e identifique as obrigações, o prazo de cumprimento e a data de início. Guarde uma cópia.", 1, 0),
  ("Na primeira semana, monte o calendário de verificações. Em regra, verifique a cada seis meses. Em prazos curtos, verifique ao menos uma vez no meio do prazo e outra no final. Preencha também a ficha de acompanhamento.", 2, 1),
  ("A cada verificação, confirme com o servidor o cumprimento de cada obrigação. Anote a data, o resultado e a forma de comprovação, e arquive as evidências.", 3, 2),
  ("Se motivos alheios à vontade do servidor o impedirem de cumprir as obrigações, ele deve comunicar de imediato à autoridade que celebrou o Termo. Oriente o servidor e informe também a Coger.", 4, 3),
 ]),
 dict(kind="cards", title="O que cabe a você, passo a passo (2 de 2)", cols=1, start=5, items=[
  dict(head="Se houver descumprimento", text="Comunique imediatamente à Coger. Não espere o fim do prazo."),
  dict(head="Se você deixar a chefia, se afastar ou o servidor mudar de unidade", text="O substituto ou sucessor assume a fiscalização. Entregue a ele o Guia, o Termo e a ficha, e comunique a Coger em até cinco dias úteis."),
  dict(head="Ao final do prazo", text="Informe à Coger, por escrito, se as obrigações foram cumpridas ou não, conforme o modelo de comunicação final."),
 ], beats=[
  ("Se houver descumprimento, comunique imediatamente à Coger. Não espere o fim do prazo.", 1, 0),
  ("Se você deixar a chefia, se afastar, ou se o servidor mudar de unidade, o substituto ou sucessor assume a fiscalização. Entregue a ele o guia, o Termo e a ficha, e comunique a Coger em até cinco dias úteis.", 2, 1),
  ("E, ao final do prazo, informe à Coger, por escrito, se as obrigações foram cumpridas ou não.", 3, 2),
 ]),
 dict(kind="cards", title="O que não fazer", cols=1, items=[
  dict(head="Não altere, dispense nem prorrogue", text="Obrigações e prazos do Termo só podem ser modificados pela autoridade que o celebrou.", color=RED, icon="x"),
  dict(head="Não apure por conta própria", text="Constatado o descumprimento, comunique a Coger.", color=RED, icon="x"),
  dict(head="Não exponha o Termo nem o servidor", text="Trate as informações com reserva, restritas ao necessário para o acompanhamento.", color=RED, icon="x"),
  dict(head="Não deixe para o último dia", text="A verificação não deve ficar para o último dia do prazo.", color=RED, icon="x"),
 ], beats=[
  ("Atenção ao que não fazer. Não altere, não dispense e não prorrogue obrigações ou prazos do Termo. Só a autoridade que o celebrou pode fazer isso.", 1, 0),
  ("Não apure por conta própria o descumprimento. Comunique a Coger.", 2, 1),
  ("Não exponha o Termo nem o servidor. Trate as informações com reserva, restritas ao necessário para o acompanhamento.", 3, 2),
  ("E não deixe a verificação para o último dia do prazo.", 4, 3),
 ]),
 dict(kind="cards", title="Como comunicar um descumprimento", cols=2, items=[
  dict(head="Número do processo do TAC", text="Identifique o processo a que o Termo se refere."),
  dict(head="Nome do servidor", text="Servidor que celebrou o Termo."),
  dict(head="Obrigação descumprida", text="Conforme descrita no Termo."),
  dict(head="Data da constatação", text="Dia em que o descumprimento foi verificado."),
  dict(head="Evidências disponíveis", text="Mensagens, documentos e registros.", span=True),
  dict(head="Envie de imediato, por escrito, para a Coger", text=EMAIL, color=YELLOW, icon="mail", span=True, big=True),
 ], beats=[
  ("Constatou um descumprimento? Envie à Coger, de imediato, uma comunicação escrita com o número do processo do TAC e o nome do servidor;", 2, None),
  ("a obrigação descumprida e a data em que o descumprimento foi constatado;", 4, None),
  ("e as evidências disponíveis, como mensagens, documentos e registros.", 5, 4),
  (f"Encaminhe a comunicação para a caixa funcional {EMAIL}. A Coger decidirá as providências, inclusive a instauração do processo disciplinar.", 6, 5),
 ]),
 dict(kind="ficha", title="Ficha de acompanhamento", beats=[
  ("Para organizar o seu controle, use a ficha de acompanhamento. Nela você identifica o processo do TAC, o servidor, a data de início e o prazo final.", 1, None),
  ("Para cada obrigação, registre o prazo, a data da verificação, se foi cumprida, não cumprida ou está em curso, como o cumprimento foi comprovado e quem fez a verificação.", 2, None),
  ("Mantenha a ficha atualizada e as evidências arquivadas. Elas serão a base da sua comunicação final.", 3, None),
 ]),
 dict(kind="doc", title="Comunicação final à Coger", beats=[
  ("Ao final do prazo, envie à Coger a comunicação final, por escrito, com referência ao processo do TAC.", 1, None),
  ("Informe se o servidor cumpriu integralmente as obrigações assumidas ou, se for o caso, quais obrigações não foram cumpridas.", 2, None),
  ("Indique as datas das verificações realizadas e anexe as evidências. Com a sua declaração de cumprimento, não será instaurado processo disciplinar pelos mesmos fatos.", 3, None),
 ]),
 dict(kind="cards", title="Resumo: seu papel em cinco pontos", cols=1, items=[
  dict(head="Conheça o Termo", text="Obrigações, prazo e data de início."),
  dict(head="Planeje e registre", text="Calendário de verificações e ficha de acompanhamento."),
  dict(head="Verifique e guarde evidências", text="Em regra a cada seis meses, sem deixar para o último dia."),
  dict(head="Comunique a Coger", text="De imediato no descumprimento; em até cinco dias úteis na troca de chefia ou de unidade."),
  dict(head="Encerre por escrito", text="Comunicação final informando se as obrigações foram cumpridas."),
 ], beats=[
  ("Em resumo: conheça o Termo; planeje as verificações e registre tudo na ficha;", 2, None),
  ("verifique periodicamente e guarde as evidências; comunique a Coger sempre que houver descumprimento ou mudança de chefia;", 4, None),
  ("e encerre o acompanhamento com a comunicação final, por escrito.", 5, 4),
 ]),
 dict(kind="title", title="Dúvidas? Procure a Coger antes de agir",
      sub=EMAIL,
      foot="O vídeo \"Termo de Ajustamento de Conduta – TAC\" está nas trilhas de aprendizagem da Coger:\nGovernança Corporativa, Investigação e Processo Administrativo Disciplinar",
      beats=[
  (f"Em caso de dúvida sobre o Termo ou sobre o acompanhamento, procure a Coger antes de agir, pela caixa funcional {EMAIL}.", 0, None),
  ("Você também encontra o vídeo Termo de Ajustamento de Conduta, TAC, nas trilhas de aprendizagem da Coger.", 0, None),
  ("Corregedoria da Receita Federal do Brasil. Obrigado pela sua atenção e bom trabalho.", 0, None),
 ]),
]

# --------------------------------------------------------------------------
# Desenho
# --------------------------------------------------------------------------
def wrap(d, text, font, maxw):
    lines = []
    for para in text.split("\n"):
        cur = ""
        for w in para.split():
            t = (cur + " " + w).strip()
            if d.textlength(t, font=font) <= maxw or not cur:
                cur = t
            else:
                lines.append(cur); cur = w
        lines.append(cur)
    return lines

def shadow_card(img, box, radius=22, fill=WHITE, outline=None, width=0):
    d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = box
    d.rounded_rectangle((x0 + 3, y0 + 5, x1 + 3, y1 + 5), radius, fill=(214, 221, 233))
    d.rounded_rectangle(box, radius, fill=fill, outline=outline, width=width)

def base_frame(si, sc):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, W, 150), fill=WHITE)
    d.rectangle((0, 150, W, 156), fill=NAVY)
    d.rectangle((0, 150, 420, 156), fill=YELLOW)
    lg = logo(112)
    img.paste(lg, (60, 19), lg)
    d.text((300, 75), sc["title"], font=F(50, "Bold"), fill=NAVY, anchor="lm")
    d.text((W - 60, 75), f"{si + 1} / {len(SCENES)}", font=F(28, "Medium"), fill=GREY, anchor="rm")
    return img

def draw_icon(d, cx, cy, kind, color, label=None):
    r = 30
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)
    fg = NAVY if color == YELLOW else WHITE
    if kind == "x":
        d.line((cx - 11, cy - 11, cx + 11, cy + 11), fill=fg, width=6)
        d.line((cx - 11, cy + 11, cx + 11, cy - 11), fill=fg, width=6)
    elif kind == "check":
        d.line((cx - 13, cy + 1, cx - 3, cy + 11, cx + 14, cy - 10), fill=fg, width=6, joint="curve")
    elif kind == "dot":
        d.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=fg)
    elif kind == "mail":
        d.rectangle((cx - 15, cy - 10, cx + 15, cy + 10), outline=fg, width=3)
        d.line((cx - 15, cy - 10, cx, cy + 2, cx + 15, cy - 10), fill=fg, width=3)
    else:
        d.text((cx, cy), str(label), font=F(30, "Bold"), fill=fg, anchor="mm")

def render_cards(si, sc, nvis, hl):
    img = base_frame(si, sc)
    d = ImageDraw.Draw(img)
    items, cols = sc["items"], sc["cols"]
    X0, X1, Y0, Y1, GAP = 70, W - 70, 186, 880, 22
    hf, tf = F(33, "Bold"), F(29)
    # distribui em linhas
    rows, cur = [], []
    for i, it in enumerate(items):
        if it.get("span"):
            if cur: rows.append(cur); cur = []
            rows.append([i])
        else:
            cur.append(i)
            if len(cur) == cols: rows.append(cur); cur = []
    if cur: rows.append(cur)
    def geom(row):
        n = 1 if items[row[0]].get("span") else cols
        cw = (X1 - X0 - GAP * (n - 1)) / n
        return n, cw
    def measure(i, cw):
        it = items[i]
        tfont = F(44, "Bold") if it.get("big") else tf
        hl_ = wrap(d, it["head"], hf, cw - 130)
        tl_ = wrap(d, it["text"], tfont, cw - 130)
        lh = 56 if it.get("big") else 38
        return hl_, tl_, 22 + len(hl_) * 42 + 6 + len(tl_) * lh + 20, tfont, lh
    rh = []
    for row in rows:
        n, cw = geom(row)
        rh.append(max(measure(i, cw)[2] for i in row))
    total = sum(rh) + GAP * (len(rows) - 1)
    if total > Y1 - Y0:
        GAP2 = (Y1 - Y0 - sum(rh)) / (len(rows) - 1)
        if GAP2 < 10: print(f"!! cena {si + 1} excede a área")
        total = Y1 - Y0
    else:
        GAP2 = GAP
    arrows = []
    y = Y0 + min(40, (Y1 - Y0 - total) / 2)
    for row, h in zip(rows, rh):
        n, cw = geom(row)
        for k, i in enumerate(row):
            if i >= nvis: continue
            it = items[i]
            x = X0 + k * (cw + GAP)
            color = it.get("color", BLUE)
            active = (hl == i)
            shadow_card(img, (x, y, x + cw, y + h), outline=NAVY if active else (222, 228, 238), width=5 if active else 2)
            d.rounded_rectangle((x, y, x + 12, y + h), 6, fill=color)
            draw_icon(d, x + 62, y + 22 + 30, it.get("icon", "num"), color, sc.get("start", 1) + i)
            hl_, tl_, _, tfont, lh = measure(i, cw)
            ty = y + 22
            for ln in hl_:
                d.text((x + 112, ty), ln, font=hf, fill=NAVY); ty += 42
            ty += 6
            for ln in tl_:
                d.text((x + 112, ty), ln, font=tfont, fill=NAVY if it.get("big") else INK); ty += lh
            if sc.get("flow") and i + 1 < nvis and k < n - 1:
                ax, ay = x + cw + GAP / 2, y + h / 2
                arrows.append((ax, ay))
        y += h + GAP2
    for ax, ay in arrows:
        d.ellipse((ax - 20, ay - 20, ax + 20, ay + 20), fill=NAVY)
        d.polygon((ax - 6, ay - 10, ax + 9, ay, ax - 6, ay + 10), fill=WHITE)
    return img

def render_title(si, sc, nvis, hl):
    img = Image.new("RGB", (W, H), NAVY)
    d = ImageDraw.Draw(img)
    for yy in range(H):  # leve degradê
        c = tuple(round(a + (b - a) * yy / H) for a, b in zip((0, 40, 112), (0, 24, 70)))
        d.line((0, yy, W, yy), fill=c)
    lg = logo(300, white=True)
    img.paste(lg, ((W - lg.width) // 2, 70), lg)
    d.rectangle((W // 2 - 110, 420, W // 2 + 110, 428), fill=YELLOW)
    d.text((W // 2, 505), sc["title"], font=F(80, "ExtraBold"), fill=WHITE, anchor="mm")
    y = 600
    for ln in sc["sub"].split("\n"):
        d.text((W // 2, y), ln, font=F(46, "SemiBold"), fill=(214, 226, 247), anchor="mm"); y += 62
    y = 770
    for ln in sc["foot"].split("\n"):
        d.text((W // 2, y), ln, font=F(28, "Medium"), fill=(170, 188, 222), anchor="mm"); y += 40
    return img

def render_ficha(si, sc, nvis, hl):
    img = base_frame(si, sc)
    d = ImageDraw.Draw(img)
    x0, x1, y0 = 70, W - 70, 196
    shadow_card(img, (x0, y0, x1, y0 + 120), outline=NAVY if nvis == 1 else (222, 228, 238), width=5 if nvis == 1 else 2)
    fields = [("Processo do TAC nº", 420), ("Servidor", 560), ("Início", 290), ("Prazo final", 320)]
    x = x0 + 36
    for lab, wd in fields:
        d.text((x, y0 + 24), lab, font=F(25, "SemiBold"), fill=BLUE)
        d.line((x, y0 + 94, x + wd - 50, y0 + 94), fill=GREY, width=2)
        x += wd
    if nvis >= 2:
        ty = y0 + 146
        cols = [("Obrigação\n(conforme o Termo)", 400), ("Prazo", 190), ("Data da\nverificação", 230),
                ("Cumprida?\n(sim / não / em curso)", 330), ("Como foi\ncomprovado", 320), ("Responsável pela\nverificação", 310)]
        th, rhh = 104, 76
        hi = (nvis == 2)
        shadow_card(img, (x0, ty, x1, ty + th + 3 * rhh), radius=16, outline=NAVY if hi else (222, 228, 238), width=5 if hi else 2)
        d.rounded_rectangle((x0 + 5, ty + 5, x1 - 5, ty + th), 12, fill=NAVY)
        x = x0
        for lab, wd in cols:
            yy = ty + th / 2 - (len(lab.split("\n")) - 1) * 16
            for ln in lab.split("\n"):
                d.text((x + wd / 2, yy), ln, font=F(25, "SemiBold"), fill=WHITE, anchor="mm"); yy += 32
            if x > x0:
                d.line((x, ty + th, x, ty + th + 3 * rhh - 6), fill=(205, 213, 227), width=2)
            x += wd
        for r in range(1, 3):
            d.line((x0 + 8, ty + th + r * rhh, x1 - 8, ty + th + r * rhh), fill=(205, 213, 227), width=2)
    if nvis >= 3:
        ty = y0 + 146 + 104 + 3 * 76 + 28
        shadow_card(img, (x0, ty, x1, ty + 104), outline=NAVY, width=5)
        d.rounded_rectangle((x0, ty, x0 + 12, ty + 104), 6, fill=GREEN)
        draw_icon(d, x0 + 62, ty + 52, "check", GREEN)
        d.text((x0 + 112, ty + 52), "Ficha atualizada + evidências arquivadas = base da comunicação final à Coger",
               font=F(33, "Bold"), fill=NAVY, anchor="lm")
    return img

def render_doc(si, sc, nvis, hl):
    img = base_frame(si, sc)
    d = ImageDraw.Draw(img)
    px0, py0, px1, py1 = 70, 190, 1000, 878
    shadow_card(img, (px0, py0, px1, py1), radius=10)
    d.rectangle((px0, py0, px1, py0 + 12), fill=NAVY)
    lg = logo(70); img.paste(lg, (px0 + 40, py0 + 32), lg)
    d.text((px1 - 40, py0 + 66), "MODELO", font=F(24, "Bold"), fill=GREY, anchor="rm")
    body = ("À Corregedoria da Receita Federal do Brasil.\n\n"
            "Referência: TAC, processo nº ______.\n\n"
            "Informo que, no prazo de cumprimento do Termo, que terminou em __/__/____, "
            "o servidor [nome] [cumpriu integralmente as obrigações assumidas / "
            "não cumpriu as seguintes obrigações: ____].\n\n"
            "As verificações foram realizadas em __/__/____ e __/__/____, e as evidências seguem anexas.\n\n"
            "[Local e data.]\n[Nome, cargo e assinatura do chefe imediato.]")
    y = py0 + 128
    f = F(27)
    for para in body.split("\n"):
        if not para: y += 16; continue
        for ln in wrap(d, para, f, px1 - px0 - 80):
            d.text((px0 + 40, y), ln, font=f, fill=INK); y += 37
    pts = [("Por escrito, ao final do prazo", "Com referência ao número do processo do TAC."),
           ("Cumpriu ou não cumpriu", "Cumprimento integral ou indicação das obrigações não cumpridas."),
           ("Verificações e evidências", "Datas das verificações realizadas e evidências anexas.")]
    cx0, cx1, y = 1040, W - 70, 190
    for i, (hd, tx) in enumerate(pts[:nvis]):
        tl = wrap(d, tx, F(29), cx1 - cx0 - 130)
        h = 22 + 42 + 6 + len(tl) * 38 + 22
        act = (i == nvis - 1)
        shadow_card(img, (cx0, y, cx1, y + h), outline=NAVY if act else (222, 228, 238), width=5 if act else 2)
        d.rounded_rectangle((cx0, y, cx0 + 12, y + h), 6, fill=BLUE)
        draw_icon(d, cx0 + 62, y + 52, "num", BLUE, i + 1)
        d.text((cx0 + 112, y + 22), hd, font=F(33, "Bold"), fill=NAVY)
        ty = y + 70
        for ln in tl:
            d.text((cx0 + 112, ty), ln, font=F(29), fill=INK); ty += 38
        y += h + 22
    if nvis >= 3:
        d.rounded_rectangle((cx0, y + 6, cx1, y + 96), 18, fill=(227, 244, 235), outline=GREEN, width=3)
        d.text(((cx0 + cx1) / 2, y + 51), "Enviar para: " + EMAIL, font=F(29, "Bold"), fill=GREEN, anchor="mm")
    return img

RENDER = dict(cards=render_cards, title=render_title, ficha=render_ficha, doc=render_doc)

CAP_FONT = F(40, "SemiBold")
def caption_chunks(text):
    d = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    out = []
    for sent in re.split(r"(?<=[.?!;])\s+", text.strip()):
        lines = wrap(d, sent, CAP_FONT, 1560)
        # equilibra em blocos de até 2 linhas
        for i in range(0, len(lines), 2):
            out.append(" ".join(lines[i:i + 2]))
    # junta blocos muito curtos ao anterior quando couber
    merged = []
    for c in out:
        if merged and len(wrap(d, merged[-1] + " " + c, CAP_FONT, 1560)) <= 2 and len(c) < 28:
            merged[-1] += " " + c
        else:
            merged.append(c)
    return merged

def with_caption(base, text):
    img = base.convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    lines = wrap(d, text, CAP_FONT, 1560)
    bw = max(d.textlength(l, font=CAP_FONT) for l in lines) + 90
    bh = 34 + len(lines) * 54
    y1 = H - 34; y0 = y1 - bh
    d.rounded_rectangle(((W - bw) / 2, y0, (W + bw) / 2, y1), 20, fill=(8, 16, 40, 232))
    y = y0 + 17 + 27
    for l in lines:
        d.text((W / 2, y), l, font=CAP_FONT, fill=WHITE, anchor="mm"); y += 54
    return Image.alpha_composite(img, ov).convert("RGB")

# --------------------------------------------------------------------------
# Locução
# --------------------------------------------------------------------------
def say_text(t):
    t = t.replace(EMAIL, EMAIL_SAY)
    t = t.replace("TAC", "Táqui").replace("Coger", "Cogér").replace("coger", "cogér")
    return t

PIPER_MODEL = os.environ.get("PIPER_MODEL", os.path.join(HERE, "_voice", "pt_BR-faber-medium.onnx"))

def tts(text, path):
    """Locução neural (Piper, voz pt_BR-faber-medium); sem o modelo, usa RHVoice."""
    raw = path + ".raw.wav"
    if os.path.exists(PIPER_MODEL):
        subprocess.run(["piper", "-m", PIPER_MODEL, "-f", raw, "--length-scale", "1.06",
                        "--sentence-silence", "0.32"],
                       input=say_text(text).encode(), check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        subprocess.run(["RHVoice-test", "-p", "Leticia-F123", "-r", "95", "-o", raw],
                       input=say_text(text).encode(), check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-ar", "44100", "-ac", "1",
                    "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
                           "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
                           "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,"
                           "volume=4dB,alimiter=limit=0.9",
                    path], check=True)
    os.remove(raw)
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()

# Narração gravada (variável NARRATION): grupos de cenas (índices) e trechos de fala
# correspondentes na gravação, em segundos, delimitados pelas pausas longas.
NARR_GROUPS = [(i, i) for i in range(13)]
NARR_SECTIONS = [(0.94, 18.13), (20.17, 59.26), (61.18, 83.59), (85.18, 126.31), (131.18, 155.38),
                 (156.23, 200.23), (203.17, 228.54), (228.96, 248.86), (252.20, 281.55),
                 (284.22, 309.78), (310.18, 332.10), (334.20, 349.11), (349.44, 373.99)]

LEAD, GAP_BEAT, TAIL = 0.7, 0.45, 0.9   # segundos
XF = 10                                 # quadros de transição

def main():
    # 1) áudio e linha do tempo
    SR = 44100
    pcm = bytearray()
    def silence(sec): pcm.extend(b"\0\0" * round(sec * SR))
    timeline = []   # (dur_frames, scene, nvis, hl, caption)
    srt = []
    script = []
    t = 0.0
    def push(sec, si, nv, hl, cap):
        nonlocal t
        n = round((t + sec) * FPS) - round(t * FPS)
        if cap: srt.append((t, t + sec, cap))
        events.append((t, sec, si, nv, hl, cap))
        timeline.append((n, si, nv, hl, cap)); t += sec
    events, speech = [], []
    for si, sc in enumerate(SCENES):
        t0 = t
        first = sc["beats"][0]
        silence(LEAD); push(LEAD, si, first[1], first[2], None)
        sp0 = t
        for bi, (text, nv, hl) in enumerate(sc["beats"]):
            wav = os.path.join(WORK, f"s{si:02d}b{bi:02d}.wav")
            dur = tts(text, wav)
            with wave.open(wav) as w: pcm.extend(w.readframes(w.getnframes()))
            pad = TAIL if bi == len(sc["beats"]) - 1 else GAP_BEAT
            silence(pad)
            chunks = caption_chunks(text)
            wts = [len(c) + 6 for c in chunks]
            for ci, (c, wt) in enumerate(zip(chunks, wts)):
                sec = dur * wt / sum(wts)
                push(sec, si, nv, hl, c)
            sp1 = t
            push(pad, si, nv, hl, None)
        speech.append((sp0, sp1))
        script.append((si, sc, t0, t))
    total = t
    narr = os.environ.get("NARRATION")
    if narr:
        # Ressincroniza a linha do tempo com uma narração gravada: as pausas longas da
        # gravação (NARR_SECTIONS) marcam o início e o fim da fala de cada grupo de cenas.
        ntotal = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                       "format=duration", "-of", "csv=p=0", narr]).decode())
        pts = [(0.0, 0.0)]
        for (a, b), (na, nb) in zip(NARR_GROUPS, NARR_SECTIONS):
            pts += [(speech[a][0], na), (speech[b][1], nb)]
        pts.append((total, ntotal))
        def warp(x):
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                if x <= x1: return y0 + (x - x0) * (y1 - y0) / (x1 - x0)
            return ntotal
        timeline.clear(); srt.clear()
        for (ts_, sec, si, nv, hl, cap) in events:
            a, b = warp(ts_), warp(ts_ + sec)
            timeline.append((round(b * FPS) - round(a * FPS), si, nv, hl, cap))
            if cap: srt.append((a, b, cap))
        total = ntotal
    wav_all = os.path.join(WORK, "locucao.wav")
    with wave.open(wav_all, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(pcm))
    print(f"duração total: {total:.1f}s ({total / 60:.1f} min)")

    # 2) vídeo
    silent = os.path.join(HERE, "TAC_Chefe_Imediato_sem_voz.mp4")
    voiced = os.path.join(HERE, "TAC_Chefe_Imediato_com_voz.mp4")
    srt_path = os.path.join(HERE, "TAC_Chefe_Imediato_legendas.srt")
    if narr:
        silent = os.path.join(WORK, "narracao_sem_audio.mp4")
        voiced = os.path.join(HERE, "TAC_Chefe_Imediato_narracao.mp4")
        srt_path = os.path.join(HERE, "TAC_Chefe_Imediato_narracao_legendas.srt")
        wav_all = narr
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an",
                           "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
                           "-movflags", "+faststart", silent], stdin=subprocess.PIPE)
    cache, prev, prev_key = {}, None, None
    for n, si, nv, hl, cap in timeline:
        key = (si, nv, hl)
        if key not in cache:
            cache[key] = RENDER[SCENES[si]["kind"]](si, SCENES[si], nv, hl)
        img = with_caption(cache[key], cap) if cap else cache[key]
        k = 0
        if prev is not None and key != prev_key:
            k = min(XF, n)
            for j in range(1, k + 1):
                ff.stdin.write(Image.blend(prev, img, j / (k + 1)).tobytes())
        b = img.tobytes()
        for _ in range(n - k): ff.stdin.write(b)
        prev, prev_key = img, key
    ff.stdin.close(); ff.wait()
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", silent, "-i", wav_all, "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"]
                   + (["-af", "volume=3.5dB,alimiter=limit=0.9"] if narr else ["-shortest"])
                   + [voiced], check=True)

    # 3) legendas .srt
    def ts(x):
        ms = round(x * 1000)
        return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, (a, b, c) in enumerate(srt, 1):
            f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{c}\n\n")

    # 4) roteiro de locução
    if not narr: roteiro(script, total)

def roteiro(script, total):
    from docx import Document
    from docx.shared import Pt, Cm, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    mmss = lambda x: f"{int(x) // 60:02d}:{int(x) % 60:02d}"
    png = os.path.join(WORK, "logo.png"); LOGO.save(png)
    doc = Document()
    for s in doc.sections:
        s.left_margin = s.right_margin = Cm(2); s.top_margin = s.bottom_margin = Cm(2)
    st = doc.styles["Normal"]; st.font.name = "Calibri"; st.font.size = Pt(11)
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(png, width=Cm(4.5))
    h = doc.add_paragraph(); h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = h.add_run("ROTEIRO DE LOCUÇÃO"); r.bold = True; r.font.size = Pt(18); r.font.color.rgb = RGBColor(*NAVY)
    h = doc.add_paragraph(); h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = h.add_run("Vídeo institucional: Guia do Chefe Imediato – Acompanhamento do cumprimento do TAC"); r.bold = True; r.font.size = Pt(12)
    doc.add_paragraph(
        f"Duração de referência: {mmss(total)} (mesma marcação de tempo do vídeo sem voz e do arquivo de legendas .srt). "
        "Público: chefes imediatos responsáveis pelo acompanhamento de TAC na RFB. "
        "Fontes: Guia do Chefe Imediato (Coger/RFB) e Portaria Normativa CGU nº 27/2022, arts. 61 a 72.")
    doc.add_paragraph(
        "Orientações de gravação: tom institucional, claro e cordial; ritmo de cerca de 140 palavras por minuto; "
        "pausa breve entre os blocos de cada cena, acompanhando a entrada dos elementos na tela. "
        f"Pronúncias: TAC = \"táqui\"; Coger = \"cogér\"; e-mail {EMAIL} = "
        "\"diaco ponto d f ponto coger arroba r f b ponto gov ponto b r\".")
    for si, sc, a, b in script:
        hp = doc.add_paragraph(); hp.paragraph_format.space_before = Pt(14)
        r = hp.add_run(f"CENA {si + 1}  |  {mmss(a)} – {mmss(b)}  |  {sc['title']}")
        r.bold = True; r.font.size = Pt(12); r.font.color.rgb = RGBColor(*NAVY)
        tb = doc.add_table(rows=1, cols=3); tb.style = "Table Grid"
        for c, tx in zip(tb.rows[0].cells, ("Bloco", "Na tela", "Locução")):
            c.text = ""; rr = c.paragraphs[0].add_run(tx); rr.bold = True
        shown = 0
        for bi, (text, nv, hl) in enumerate(sc["beats"]):
            cells = tb.add_row().cells
            cells[0].text = f"{si + 1}.{bi + 1}"
            if sc["kind"] == "title":
                tela = (sc["title"] + " – " + sc["sub"].replace("\n", " ")) if bi == 0 else "(mesma tela)"
            elif sc["kind"] == "cards":
                new = sc["items"][shown:nv]; shown = max(shown, nv)
                tela = "\n".join(f"• {it['head']}: {it['text']}" for it in new) or "(mesma tela)"
            elif sc["kind"] == "ficha":
                tela = ["Cabeçalho da ficha: processo do TAC, servidor, início e prazo final.",
                        "Tabela: obrigação, prazo, data da verificação, cumprida?, como foi comprovado, responsável.",
                        "Destaque: ficha atualizada + evidências arquivadas = base da comunicação final."][bi]
            else:
                tela = ["Modelo da comunicação final + ponto 1: por escrito, ao final do prazo.",
                        "Ponto 2: cumpriu ou não cumpriu as obrigações.",
                        f"Ponto 3: verificações e evidências. Enviar para {EMAIL}."][bi]
            cells[1].text = tela; cells[2].text = text
        for row in tb.rows:
            row.cells[0].width = Cm(1.6); row.cells[1].width = Cm(7.2); row.cells[2].width = Cm(8.2)
    doc.save(os.path.join(HERE, "Roteiro_de_Locucao_TAC.docx"))

if __name__ == "__main__":
    if "--preview" in sys.argv:
        out = os.path.join(WORK, "preview"); os.makedirs(out, exist_ok=True)
        for si, sc in enumerate(SCENES):
            text, nv, hl = sc["beats"][-1]
            im = RENDER[sc["kind"]](si, sc, nv, hl)
            with_caption(im, caption_chunks(text)[0]).resize((960, 540)).save(os.path.join(out, f"s{si:02d}.png"))
    else:
        main()
